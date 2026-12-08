import { afterEach, describe, expect, it, vi } from "vitest";
import * as brief from "../src/data/brief";
import {
  BOOKING_WINDOW_DAYS,
  BUDGETS,
  buildEmail,
  NOTE_MAX,
  normalizePhone,
  OFFERS,
  POST,
  SLOT_HOURS,
  validateLead,
} from "./lead";

// 9 Dec 2026, 23:30 in Algiers (22:30 UTC) — late enough to catch an off-by-one day.
const NOW = new Date("2026-12-09T22:30:00Z");

const valid = {
  lang: "fr",
  offer: "ecommerce",
  name: "  Karim   Benali ",
  phone: "0696 28 15 00",
  budget: "dzd-4",
  note: "Boutique de vêtements",
  date: "2026-12-10",
  hour: 15,
  timeZone: "Europe/Paris",
  website: "",
  startedAt: NOW.getTime() - 60_000,
};

describe("the page and the server agree", () => {
  it("on every option id", () => {
    expect(Object.keys(OFFERS)).toEqual([...brief.OFFER_IDS]);
    const clientBudgets = brief.CURRENCIES.flatMap((currency) =>
      brief.BUDGET_BOUNDS[currency].map((_, tier) => brief.budgetId(currency, tier)),
    );
    expect(Object.keys(BUDGETS)).toEqual(clientBudgets);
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
      lead: { name: "Karim Benali", phone: "+213696281500", budget: "dzd-4", hour: 15 },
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
    const result = validateLead({ offer: "logo", budget: "dzd-9" }, NOW);
    expect(result).toEqual({
      ok: false,
      errors: ["lang", "offer", "name", "phone", "budget", "slot"],
    });
  });

  it("flags the honeypot and inhumanly fast submissions as spam", () => {
    expect(validateLead({ ...valid, website: "x" }, NOW)).toMatchObject({ spam: true });
    expect(validateLead({ ...valid, startedAt: NOW.getTime() - 500 }, NOW)).toMatchObject({
      spam: true,
    });
  });
});

describe("buildEmail", () => {
  it("puts the website type and budget tier up front, and escapes visitor input", () => {
    const result = validateLead({ ...valid, note: "<script>alert(1)</script>" }, NOW);
    if (!result.ok) throw new Error("expected a valid lead");
    const email = buildEmail(result.lead);

    expect(email.subject).toBe("[4/5 · 600,000 – 1,200,000 DA] E-commerce platform — Karim Benali");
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

  const request = (body: unknown) =>
    new Request("http://localhost/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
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

  it("answers 400 with the invalid fields", async () => {
    const response = await POST(request({ ...valid, phone: "nope" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ fields: expect.arrayContaining(["phone"]) });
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
