import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as brief from "../src/data/brief";
import {
  BOOKING_WINDOW_DAYS,
  BUDGET_TIERS,
  budgetRank,
  buildEmail,
  buildLeadEvent,
  NOTE_MAX,
  normalizePhone,
  OFFERS,
  POST,
  rateLimited,
  SLOT_HOURS,
  validateLead,
  validEventId,
} from "./lead";

// 9 Dec 2026, 23:30 in Algiers (22:30 UTC) — late enough to catch an off-by-one day.
const NOW = new Date("2026-12-09T22:30:00Z");

const valid = {
  lang: "fr",
  offer: "ecommerce",
  name: "  Karim   Benali ",
  phone: "0696 28 15 00",
  currency: "dzd",
  amount: 750_000,
  note: "Boutique de vêtements",
  date: "2026-12-10",
  hour: 15,
  timeZone: "Europe/Paris",
  hp: "",
  elapsed: 60_000,
};

describe("the page and the server agree", () => {
  it("on every option id", () => {
    expect(Object.keys(OFFERS)).toEqual([...brief.OFFER_IDS]);
    expect(Object.keys(BUDGET_TIERS)).toEqual([...brief.CURRENCIES]);
    expect([...SLOT_HOURS]).toEqual([...brief.SLOT_HOURS]);
    expect(BOOKING_WINDOW_DAYS).toBe(brief.BOOKING_WINDOW_DAYS);
    expect(NOTE_MAX).toBe(brief.NOTE_MAX);
  });
});

describe("normalizePhone", () => {
  it.each([
    ["0696 28 15 00", "+213696281500"],
    ["+213 696-28-15-00", "+213696281500"],
    ["00213696281500", "+213696281500"],
    ["+33 6 12 34 56 78", "+33612345678"],
  ])("%s → %s", (input, output) => {
    expect(normalizePhone(input)).toBe(output);
  });

  it.each(["", "12345", "hello", "+0 123 456 789"])("rejects %j", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("validateLead", () => {
  it("accepts and normalises a real brief", () => {
    const result = validateLead(valid, NOW);
    expect(result).toMatchObject({
      ok: true,
      spam: false,
      lead: {
        name: "Karim Benali",
        phone: "+213696281500",
        budget: { currency: "dzd", amount: 750_000 },
        hour: 15,
      },
    });
  });

  it("never books the same day, in Algiers time", () => {
    // 22:30 UTC on the 9th is already the 10th in Algiers.
    const result = validateLead(valid, new Date("2026-12-09T23:30:00Z"));
    expect(result).toEqual({ ok: false, errors: ["slot"] });
  });

  it("rejects slots outside the window or the bookable hours", () => {
    expect(validateLead({ ...valid, date: "2027-02-01" }, NOW).ok).toBe(false);
    expect(validateLead({ ...valid, hour: 13 }, NOW).ok).toBe(false);
  });

  it("reports every invalid field", () => {
    const result = validateLead({ offer: "logo", currency: "dzd", amount: -5 }, NOW);
    expect(result).toEqual({
      ok: false,
      errors: ["lang", "offer", "name", "phone", "budget", "slot"],
    });
  });

  it("drops a filled honeypot but only flags a fast submission", () => {
    expect(validateLead({ ...valid, hp: "x" }, NOW)).toMatchObject({ spam: true });
    expect(validateLead({ ...valid, elapsed: 500 }, NOW)).toMatchObject({
      spam: false,
      rushed: true,
    });
    expect(validateLead(valid, NOW)).toMatchObject({ spam: false, rushed: false });
  });

  it("ignores an autofilled legacy `website` field and a skewed client clock", () => {
    const legacy = { ...valid, hp: undefined, elapsed: undefined, website: "https://me.example" };
    // A phone whose clock runs 5 minutes ahead of the server.
    const skewed = { ...legacy, startedAt: NOW.getTime() + 5 * 60_000 - 40_000 };
    expect(validateLead(skewed, NOW)).toMatchObject({ spam: false, rushed: true });
    expect(validateLead({ ...legacy, startedAt: NOW.getTime() - 40_000 }, NOW)).toMatchObject({
      spam: false,
      rushed: false,
    });
  });
});

describe("budget", () => {
  it("ranks a typed amount into the five tiers, bounds included", () => {
    expect(budgetRank("dzd", 99_999)).toBe(1);
    expect(budgetRank("dzd", 100_000)).toBe(2);
    expect(budgetRank("dzd", 1_200_000)).toBe(5);
    expect(budgetRank("eur", 650)).toBe(1);
    expect(budgetRank("usd", 9_000)).toBe(5);
  });

  it.each([
    ["no currency", { currency: undefined }],
    ["an unknown currency", { currency: "btc" }],
    ["a string amount", { amount: "500000" }],
    ["zero", { amount: 0 }],
    ["a fraction", { amount: 1.5 }],
    ["an absurd amount", { amount: 5e12 }],
  ])("rejects %s", (_, patch) => {
    const result = validateLead({ ...valid, ...patch }, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors).toEqual(["budget"]);
  });
});

describe("buildEmail", () => {
  it("puts the website type and budget tier up front, and escapes visitor input", () => {
    const result = validateLead({ ...valid, note: "<script>alert(1)</script>" }, NOW);
    if (!result.ok) throw new Error("expected a valid lead");
    const email = buildEmail(result.lead);

    expect(email.subject).toBe("[4/5 · 750,000 DA] E-commerce platform — Karim Benali");
    expect(email.html).toContain("E-commerce platform");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).not.toContain("<script>");
    // 15:00 Algiers is 14:00 UTC.
    expect(email.text).toContain("20261210T140000Z");
    expect(email.text).toContain("Thursday, 10 December 2026 at 15:00 (Algiers)");
    expect(email.text).toContain("https://wa.me/213696281500");
    // The WhatsApp reply is written in the visitor's language, date included.
    expect(decodeURIComponent(email.text)).toContain("jeudi 10 décembre");
  });
});

describe("POST /api/lead", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  let ip = 0;
  const request = (body: unknown, headers: Record<string, string> = {}) =>
    new Request("http://localhost/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": `10.0.0.${++ip}`, ...headers },
      body: JSON.stringify(body),
    });

  it("sends the brief through Resend", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(request(valid));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(JSON.parse(String(init.body))).toMatchObject({ to: ["inbox@example.com"] });
  });

  it("flags a rushed brief in the subject instead of dropping it", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await POST(request({ ...valid, elapsed: 800 }));

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).subject).toMatch(/^\[check: sent in under 3 s\] /);
  });

  it("silently drops a filled honeypot", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(request({ ...valid, hp: "https://spam.example" }));
    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses posts from another site", async () => {
    const response = await POST(request(valid, { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
  });

  it("requires a valid Turnstile token once a secret is set", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    const fetchMock = vi.fn(async (url: string) =>
      url.includes("turnstile")
        ? new Response(JSON.stringify({ success: url !== "" }), { status: 200 })
        : new Response("{}", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(request(valid))).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();

    expect((await POST(request({ ...valid, turnstile: "token" }))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("rate-limits a burst from one address", () => {
    const at = NOW.getTime();
    const results = Array.from({ length: 7 }, (_, i) => rateLimited("192.0.2.7", at + i));
    expect(results).toEqual([false, false, false, false, false, true, true]);
    expect(rateLimited("192.0.2.7", at + 11 * 60_000)).toBe(false);
  });

  it("answers 400 with the invalid fields", async () => {
    const response = await POST(request({ ...valid, phone: "nope" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ fields: expect.arrayContaining(["phone"]) });
  });

  it("also reports the lead to Meta from the server, with the browser's event id", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    vi.stubEnv("META_CAPI_TOKEN", "EAAtoken");
    vi.stubEnv("VITE_META_PIXEL_ID", "1678012467439377");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      request(
        { ...valid, eventId: "0b6c3f9e-1c2d-4e5f-8a9b-0c1d2e3f4a5b", adConsent: true },
        {
          referer: "http://localhost/start?type=ecommerce&fbclid=AbC123",
          cookie: "_fbp=fb.1.1700000000000.42; other=1",
          "user-agent": "TestPhone/1.0",
        },
      ),
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const calls = fetchMock.mock.calls as unknown as [string, RequestInit][];
    const [url, init] = calls.find(([target]) => target.includes("graph.facebook.com")) ?? ["", {}];
    expect(url).toContain("/1678012467439377/events?access_token=EAAtoken");
    const event = JSON.parse(String(init.body)).data[0];
    expect(event).toMatchObject({
      event_name: "Lead",
      event_id: "0b6c3f9e-1c2d-4e5f-8a9b-0c1d2e3f4a5b",
      action_source: "website",
      event_source_url: "http://localhost/start?type=ecommerce&fbclid=AbC123",
      user_data: {
        fbp: "fb.1.1700000000000.42",
        fbc: `fb.1.${NOW.getTime()}.AbC123`,
        client_user_agent: "TestPhone/1.0",
      },
    });
  });

  it("still delivers the brief when Meta is down", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    vi.stubEnv("META_CAPI_TOKEN", "EAAtoken");
    vi.stubEnv("VITE_META_PIXEL_ID", "1678012467439377");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("graph.facebook.com")) throw new TypeError("network down");
        return new Response("{}", { status: 200 });
      }),
    );

    const response = await POST(request({ ...valid, eventId: "abcdef12-3456", adConsent: true }));
    expect(response.status).toBe(200);
  });

  it("tells Meta nothing when the visitor declined advertising cookies", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("LEAD_TO_EMAIL", "inbox@example.com");
    vi.stubEnv("META_CAPI_TOKEN", "EAAtoken");
    vi.stubEnv("VITE_META_PIXEL_ID", "1678012467439377");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    for (const adConsent of [false, undefined, "yes"]) {
      await POST(request({ ...valid, eventId: "abcdef12-3456", adConsent }));
    }

    const urls = (fetchMock.mock.calls as unknown as [string][]).map(([url]) => url);
    expect(urls).toHaveLength(3);
    expect(urls.every((url) => url === "https://api.resend.com/emails")).toBe(true);
  });

  it("refuses to pretend it sent anything when unconfigured", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("LEAD_DRY_RUN", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await POST(request(valid));
    expect(response.status).toBe(503);
  });
});

describe("Meta Conversions API event", () => {
  const sha = (value: string) => createHash("sha256").update(value).digest("hex");

  it("hashes what identifies the person and sends nothing in clear", () => {
    const event = buildLeadEvent({
      eventId: "abcdef12-3456",
      offer: "vitrine",
      offerLabel: OFFERS.vitrine,
      name: "Karim Ben Ali",
      phone: "+213696281500",
      ip: "198.51.100.4",
      userAgent: "UA",
      url: null,
      cookies: "",
      now: NOW,
    });
    expect(event.event_time).toBe(Math.floor(NOW.getTime() / 1000));
    expect(event.user_data).toEqual({
      ph: [sha("213696281500")],
      fn: [sha("karim")],
      ln: [sha("ben ali")],
      country: [sha("dz")],
      client_ip_address: "198.51.100.4",
      client_user_agent: "UA",
    });
    expect(JSON.stringify(event)).not.toMatch(/Karim|696281500"/);
  });

  it("only accepts event ids a browser would make", () => {
    expect(validEventId("0b6c3f9e-1c2d-4e5f-8a9b-0c1d2e3f4a5b")).not.toBeNull();
    expect(validEventId("short")).toBeNull();
    expect(validEventId("<script>alert(1)</script>")).toBeNull();
    expect(validEventId(42)).toBeNull();
  });
});
