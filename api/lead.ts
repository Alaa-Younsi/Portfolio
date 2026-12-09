/**
 * POST /api/lead — the project brief submitted from /start.
 *
 * Everything the browser sends is validated again here; the client-side checks
 * are only for the visitor's comfort. A valid brief is emailed through Resend
 * with the website type, the budget (and its 1–5 tier) and the requested Google Meet slot
 * up front, so low-budget requests can be triaged from the subject line alone.
 *
 * The file is deliberately self-contained (no imports from /src): Vercel
 * compiles each function on its own. `api/lead.test.ts` keeps the option ids
 * below in step with the ones the page offers in `src/data/brief.ts`.
 *
 * Environment (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY   required — https://resend.com/api-keys
 *   LEAD_TO_EMAIL    required — the inbox that receives the briefs
 *   LEAD_FROM_EMAIL  optional — a sender on a domain verified in Resend;
 *                    defaults to Resend's shared test sender
 *   LEAD_DRY_RUN=1   optional — validate and answer 200 without sending (local testing)
 *   TURNSTILE_SECRET_KEY optional — Cloudflare Turnstile secret; when set, every
 *                    brief must carry a valid Turnstile token (pair it with
 *                    VITE_TURNSTILE_SITE_KEY for the widget on the page)
 *
 *   META_CAPI_TOKEN  optional — Meta Conversions API token; with the pixel id
 *                    (META_PIXEL_ID or VITE_META_PIXEL_ID) every brief is also
 *                    reported to Meta as a Lead from the server
 *   META_TEST_EVENT_CODE optional — shows those events under "Test events"
 *
 * GET /api/lead answers { configured, dryRun, captcha, capi } so a deployment can be
 * checked without sending anything. It never reveals a value, only whether it is set.
 */

import { createHash } from "node:crypto";

export const LANGS = ["en", "fr", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const OFFERS = {
  ecommerce: "E-commerce platform",
  vitrine: "Showcase website (site vitrine)",
  software: "Software",
  platform: "Custom platform",
} as const;
export type OfferId = keyof typeof OFFERS;

export const CURRENCIES = ["dzd", "eur", "usd"] as const;
export type Currency = (typeof CURRENCIES)[number];

/**
 * The visitor types an amount; the server ranks it 1–5 so the subject line
 * still triages leads. Each list holds the upper bound of tiers 1–4.
 */
export const BUDGET_TIERS: Record<Currency, readonly number[]> = {
  dzd: [100_000, 300_000, 600_000, 1_200_000],
  eur: [700, 2_000, 4_000, 8_000],
  usd: [750, 2_000, 4_500, 9_000],
};
/** Anything above this is a typo (or a bot), not a budget. */
export const BUDGET_MAX = 1_000_000_000;

export const budgetRank = (currency: Currency, amount: number): number =>
  BUDGET_TIERS[currency].filter((bound) => amount >= bound).length + 1;

export function formatBudget(currency: Currency, amount: number): string {
  const number = new Intl.NumberFormat("en-US").format(amount);
  if (currency === "usd") return `$${number}`;
  if (currency === "eur") return `${number} €`;
  return `${number} DA`;
}

export type Budget = { currency: Currency; amount: number };

/** Bookable meeting hours, in Algiers time. */
export const SLOT_HOURS = [10, 11, 12, 14, 15, 16, 17, 18] as const;
/** How many days ahead a meeting can be booked. Today is never bookable. */
export const BOOKING_WINDOW_DAYS = 14;
export const MEETING_MINUTES = 30;
export const NOTE_MAX = 1500;

/** Algeria has kept UTC+1 all year round since 1981 — no DST to account for. */
const ALGIERS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 16 * 1024;
/** A human cannot fill the form faster than this; bots usually do. */
const MIN_FILL_MS = 3000;

export type Lead = {
  lang: Lang;
  offer: OfferId;
  name: string;
  /** E.164 without spaces, e.g. +213696281500. */
  phone: string;
  budget: Budget;
  note: string;
  /** Algiers calendar date, YYYY-MM-DD. */
  date: string;
  hour: (typeof SLOT_HOURS)[number];
  /** The visitor's IANA time zone, only used to show their local time. */
  timeZone: string | null;
};

export type LeadField = "lang" | "offer" | "name" | "phone" | "budget" | "note" | "slot";

export type Validation =
  | { ok: true; lead: Lead; spam: boolean; rushed: boolean }
  | { ok: false; errors: LeadField[] };

const has = <T extends object>(record: T, key: unknown): key is keyof T =>
  typeof key === "string" && Object.hasOwn(record, key);

const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * Accepts the shapes people actually type: spaces, dashes, brackets, a 00
 * international prefix, or an Algerian national number (05/06/07…).
 */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  if (/^0[5-7]\d{8}$/.test(digits)) digits = `+213${digits.slice(1)}`;
  if (!digits.startsWith("+")) digits = `+${digits}`;
  return /^\+[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** Today's calendar date in Algiers, YYYY-MM-DD. */
export function algiersToday(now: Date): string {
  return new Date(now.getTime() + ALGIERS_OFFSET_MS).toISOString().slice(0, 10);
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The UTC instant a meeting starts at. */
export function meetingStart(date: string, hour: number): Date {
  return new Date(Date.parse(`${date}T00:00:00Z`) + hour * 60 * 60 * 1000 - ALGIERS_OFFSET_MS);
}

function validTimeZone(value: string): string | null {
  if (!value || value.length > 64) return null;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return null;
  }
}

export function validateLead(input: unknown, now: Date = new Date()): Validation {
  const body = (typeof input === "object" && input !== null ? input : {}) as Record<
    string,
    unknown
  >;
  const errors: LeadField[] = [];

  const lang = has({ en: 1, fr: 1, ar: 1 }, body.lang) ? (body.lang as Lang) : null;
  if (!lang) errors.push("lang");

  const offer = has(OFFERS, body.offer) ? body.offer : null;
  if (!offer) errors.push("offer");

  const name = str(body.name).replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) errors.push("name");

  const phone = normalizePhone(str(body.phone));
  if (!phone) errors.push("phone");

  const currency = (CURRENCIES as readonly unknown[]).includes(body.currency)
    ? (body.currency as Currency)
    : null;
  const amount = typeof body.amount === "number" ? body.amount : Number.NaN;
  const budget: Budget | null =
    currency && Number.isSafeInteger(amount) && amount > 0 && amount <= BUDGET_MAX
      ? { currency, amount }
      : null;
  if (!budget) errors.push("budget");

  const note = str(body.note);
  if (note.length > NOTE_MAX) errors.push("note");

  const date = str(body.date);
  const hour = typeof body.hour === "number" ? body.hour : Number.NaN;
  const today = algiersToday(now);
  const dateOk =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    date > today &&
    date <= addDays(today, BOOKING_WINDOW_DAYS);
  const hourOk = (SLOT_HOURS as readonly number[]).includes(hour);
  if (!dateOk || !hourOk) errors.push("slot");

  if (errors.length > 0 || !lang || !offer || !phone || !budget) {
    return { ok: false, errors };
  }

  // A filled honeypot is a bot: answer as if it worked so it learns nothing,
  // but never send it. Speed is only a hint — a real person with autofill can
  // be quick — so a rushed brief is still delivered, flagged in the subject.
  // `elapsed` is measured on the visitor's own clock, so a phone whose clock
  // is off by minutes can't make a real brief look rushed.
  const spam = str(body.hp) !== "";
  const elapsed =
    typeof body.elapsed === "number"
      ? body.elapsed
      : typeof body.startedAt === "number"
        ? now.getTime() - body.startedAt
        : Number.POSITIVE_INFINITY;
  const rushed = !(elapsed >= MIN_FILL_MS);

  return {
    ok: true,
    spam,
    rushed,
    lead: {
      lang,
      offer,
      name,
      phone,
      budget,
      note,
      date,
      hour: hour as Lead["hour"],
      timeZone: validTimeZone(str(body.timeZone)),
    },
  };
}

/* ------------------------------------------------------------------------ */
/* The email                                                                 */
/* ------------------------------------------------------------------------ */

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

const LANG_NAMES: Record<Lang, string> = { en: "English", fr: "French", ar: "Arabic" };
const LOCALES: Record<Lang, string> = { en: "en-GB", fr: "fr-FR", ar: "ar-DZ" };

const formatIn = (
  instant: Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
  locale = "en-GB",
): string =>
  new Intl.DateTimeFormat(locale, { timeZone, hourCycle: "h23", ...options }).format(instant);

const gcalStamp = (instant: Date): string =>
  instant
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

/** A WhatsApp reply in the visitor's own language, ready to send. */
function whatsappReply(lead: Lead, when: string): string {
  const first = lead.name.split(" ")[0] ?? lead.name;
  switch (lead.lang) {
    case "fr":
      return `Bonjour ${first}, c'est Alaa. J'ai bien reçu votre demande de projet. Je vous confirme notre appel Google Meet le ${when} (heure d'Alger). Voici le lien : `;
    case "ar":
      return `مرحبًا ${first}، معك علاء. لقد استلمت طلب مشروعك. أؤكد لك موعد مكالمتنا على Google Meet يوم ${when} (بتوقيت الجزائر). إليك الرابط: `;
    default:
      return `Hello ${first}, this is Alaa. I received your project request. Our Google Meet call is confirmed for ${when} (Algiers time). Here is the link: `;
  }
}

export function buildEmail(lead: Lead): { subject: string; html: string; text: string } {
  const offer = OFFERS[lead.offer];
  const budget = {
    rank: budgetRank(lead.budget.currency, lead.budget.amount),
    label: formatBudget(lead.budget.currency, lead.budget.amount),
  };
  const start = meetingStart(lead.date, lead.hour);
  const end = new Date(start.getTime() + MEETING_MINUTES * 60 * 1000);

  const algiers = formatIn(start, "Africa/Algiers", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  // In the visitor's language: it goes into the WhatsApp reply written to them.
  const short = formatIn(
    start,
    "Africa/Algiers",
    { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" },
    LOCALES[lead.lang],
  );
  const local =
    lead.timeZone && lead.timeZone !== "Africa/Algiers"
      ? `${formatIn(start, lead.timeZone, {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })} (${lead.timeZone})`
      : null;

  const digits = lead.phone.slice(1);
  const whatsapp = `https://wa.me/${digits}?text=${encodeURIComponent(whatsappReply(lead, short))}`;
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: `Google Meet — ${lead.name} (${offer})`,
    dates: `${gcalStamp(start)}/${gcalStamp(end)}`,
    ctz: "Africa/Algiers",
    details: [
      `Website type: ${offer}`,
      `Budget: ${budget.label} (${budget.rank}/5)`,
      `WhatsApp: ${lead.phone} — https://wa.me/${digits}`,
      lead.note ? `\nNotes:\n${lead.note}` : "",
    ].join("\n"),
  })}`;

  const subject = `[${budget.rank}/5 · ${budget.label}] ${offer} — ${lead.name}`;

  const rows: [string, string][] = [
    ["Website type", `<strong style="font-size:18px">${escapeHtml(offer)}</strong>`],
    ["Budget", `<strong>${escapeHtml(budget.label)}</strong> &nbsp;·&nbsp; tier ${budget.rank}/5`],
    ["Name", escapeHtml(lead.name)],
    [
      "WhatsApp",
      `<a href="https://wa.me/${digits}" style="color:#000">${escapeHtml(lead.phone)}</a>`,
    ],
    [
      "Google Meet",
      `${escapeHtml(algiers)} (Algiers)${local ? `<br><span style="color:#666">Client's time: ${escapeHtml(local)}</span>` : ""}`,
    ],
    ["Language", LANG_NAMES[lead.lang]],
    [
      "Notes",
      lead.note
        ? escapeHtml(lead.note).replace(/\n/g, "<br>")
        : '<span style="color:#999">—</span>',
    ],
  ];

  const button = (href: string, label: string, dark: boolean) =>
    `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border:1px solid #000;font-weight:600;text-decoration:none;${
      dark ? "background:#000;color:#fff" : "background:#fff;color:#000"
    }">${label}</a>`;

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f4f4f4;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#000">
<table role="presentation" width="100%" style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #000;border-collapse:collapse">
<tr><td style="padding:20px 24px;background:#000;color:#fff;font-size:13px;letter-spacing:.04em">■ NEW PROJECT BRIEF — BUDGET TIER ${budget.rank}/5</td></tr>
<tr><td style="padding:8px 24px 0">
<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px;line-height:1.5">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="padding:12px 16px 12px 0;border-bottom:1px solid #e5e5e5;color:#666;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:12px 0;border-bottom:1px solid #e5e5e5">${value}</td></tr>`,
  )
  .join("\n")}
</table></td></tr>
<tr><td style="padding:20px 24px 16px">
${button(calendar, "Create the Google Meet event", true)}
${button(whatsapp, "Confirm on WhatsApp", false)}
</td></tr>
</table></body></html>`;

  const text = [
    `NEW PROJECT BRIEF — BUDGET TIER ${budget.rank}/5`,
    "",
    `Website type: ${offer}`,
    `Budget:       ${budget.label} (${budget.rank}/5)`,
    `Name:         ${lead.name}`,
    `WhatsApp:     ${lead.phone}  https://wa.me/${digits}`,
    `Google Meet:  ${algiers} (Algiers)${local ? `\n              Client's time: ${local}` : ""}`,
    `Language:     ${LANG_NAMES[lead.lang]}`,
    "",
    "Notes:",
    lead.note || "—",
    "",
    `Create the Google Meet event: ${calendar}`,
    `Confirm on WhatsApp: ${whatsapp}`,
  ].join("\n");

  return { subject, html, text };
}

/* ------------------------------------------------------------------------ */
/* The handler                                                               */
/* ------------------------------------------------------------------------ */

const json = (status: number, body: Record<string, unknown>): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

/* Best-effort burst limit. Instances are short-lived and not shared, so this
 * only blunts a single client hammering one instance; the real wall is the
 * Turnstile check below plus the Cloudflare / Vercel firewall rules. */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

export function rateLimited(ip: string, now: number = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_MAX;
}

const clientIp = (request: Request): string =>
  request.headers.get("cf-connecting-ip") ??
  request.headers.get("x-real-ip") ??
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";

/** The page the brief was sent from (it carries `fbclid` from an ad click), if it is ours. */
function sourcePage(request: Request): string | null {
  const referer = request.headers.get("referer");
  try {
    return referer && new URL(referer).host === new URL(request.url).host ? referer : null;
  } catch {
    return null;
  }
}

/** A browser always sends Origin on a fetch POST; it must be this site. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function turnstileOk(token: unknown, ip: string, secret: string): Promise<boolean> {
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") form.set("remoteip", ip);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    const outcome = (await response.json()) as { success?: boolean };
    return outcome.success === true;
  } catch {
    return false;
  }
}

export function GET(): Response {
  return json(200, {
    configured: Boolean(process.env.RESEND_API_KEY && process.env.LEAD_TO_EMAIL),
    customSender: Boolean(process.env.LEAD_FROM_EMAIL),
    dryRun: process.env.LEAD_DRY_RUN === "1",
    captcha: Boolean(process.env.TURNSTILE_SECRET_KEY),
    capi: capiConfigured(),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return json(403, { ok: false, error: "forbidden" });
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return json(415, { ok: false, error: "unsupported_media_type" });
  }

  const ip = clientIp(request);
  if (rateLimited(ip)) return json(429, { ok: false, error: "rate_limited" });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, error: "too_large" });

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "invalid_json" });
  }

  const result = validateLead(input);
  if (!result.ok) return json(400, { ok: false, error: "invalid", fields: result.errors });

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) {
    const token = (input as Record<string, unknown>).turnstile;
    if (!(await turnstileOk(token, ip, secret))) return json(403, { ok: false, error: "captcha" });
  }

  if (result.spam) return json(200, { ok: true });
  if (process.env.LEAD_DRY_RUN === "1") {
    console.warn("[lead] LEAD_DRY_RUN is on: the brief was validated but not emailed");
    return json(200, { ok: true, dryRun: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[lead] RESEND_API_KEY or LEAD_TO_EMAIL is not set");
    return json(503, { ok: false, error: "not_configured" });
  }

  // Reported to Meta alongside the email, not after it: the visitor waits for one round trip.
  const body = input as Record<string, unknown>;
  const eventId = validEventId(body.eventId);
  // Only with the visitor's consent (always given in Algeria, asked elsewhere).
  const meta =
    eventId && body.adConsent === true
      ? sendLeadEvent({
          eventId,
          offer: result.lead.offer,
          offerLabel: OFFERS[result.lead.offer],
          name: result.lead.name,
          phone: result.lead.phone,
          ip,
          userAgent: request.headers.get("user-agent") ?? "",
          url: sourcePage(request),
          cookies: request.headers.get("cookie") ?? "",
          now: new Date(),
        })
      : Promise.resolve();

  const email = buildEmail(result.lead);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_FROM_EMAIL || "Portfolio Leads <onboarding@resend.dev>",
      to: to
        .split(",")
        .map((address) => address.trim())
        .filter(Boolean),
      subject: result.rushed ? `[check: sent in under 3 s] ${email.subject}` : email.subject,
      html: email.html,
      text: email.text,
    }),
  });

  await meta;
  if (!response.ok) {
    console.error("[lead] Resend rejected the email", response.status, await response.text());
    return json(502, { ok: false, error: "send_failed" });
  }

  return json(200, { ok: true });
}

/* ------------------------------------------------------------------------ */
/* Meta Conversions API                                                      */
/* ------------------------------------------------------------------------ */

/**
 * Meta Conversions API: the server's copy of the browser pixel's `Lead`.
 * Ad blockers and iOS privacy settings stop many browser events; this one
 * leaves from Vercel. Both carry the same `event_id`, so Meta counts one lead.
 *
 * Env: `META_CAPI_TOKEN` (Events Manager → dataset → Settings → Conversions
 * API → Generate access token), the pixel id from `META_PIXEL_ID` or the
 * browser's `VITE_META_PIXEL_ID`, and optionally `META_TEST_EVENT_CODE` to see
 * events under "Test events". No token = nothing is sent.
 */

const GRAPH_VERSION = "v23.0";
const TIMEOUT_MS = 2500;

export type LeadSignal = {
  eventId: string;
  offer: string;
  offerLabel: string;
  name: string;
  /** E.164, e.g. +213696281500. */
  phone: string;
  ip: string;
  userAgent: string;
  /** The page the form was sent from. */
  url: string | null;
  cookies: string;
  now: Date;
};

const sha256 = (value: string): string => createHash("sha256").update(value).digest("hex");

/** Meta's normalisation: trimmed, lower case, then SHA-256. */
const hashed = (value: string): string[] => {
  const clean = value.trim().toLowerCase();
  return clean ? [sha256(clean)] : [];
};

const cookie = (header: string, key: string): string | undefined => {
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === key) return rest.join("=") || undefined;
  }
  return undefined;
};

/** Browser-made ids only: a UUID or similar. Anything else gets no id. */
export const validEventId = (value: unknown): string | null =>
  typeof value === "string" && /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : null;

export function buildLeadEvent(signal: LeadSignal): Record<string, unknown> {
  const [first = "", ...rest] = signal.name.split(" ");
  const fbclid = signal.url ? new URL(signal.url).searchParams.get("fbclid") : null;
  const fbc =
    cookie(signal.cookies, "_fbc") ??
    (fbclid ? `fb.1.${signal.now.getTime()}.${fbclid}` : undefined);
  const fbp = cookie(signal.cookies, "_fbp");

  const userData: Record<string, unknown> = {
    ph: [sha256(signal.phone.replace(/\D/g, ""))],
    fn: hashed(first),
    ln: hashed(rest.join(" ")),
    client_user_agent: signal.userAgent,
  };
  if (signal.phone.startsWith("+213")) userData.country = [sha256("dz")];
  if (signal.ip !== "unknown") userData.client_ip_address = signal.ip;
  if (fbc) userData.fbc = fbc;
  if (fbp) userData.fbp = fbp;

  return {
    event_name: "Lead",
    event_time: Math.floor(signal.now.getTime() / 1000),
    event_id: signal.eventId,
    action_source: "website",
    ...(signal.url ? { event_source_url: signal.url } : {}),
    user_data: userData,
    custom_data: { content_category: signal.offer, content_name: signal.offerLabel },
  };
}

export const capiConfigured = (): boolean =>
  Boolean(
    process.env.META_CAPI_TOKEN && (process.env.META_PIXEL_ID || process.env.VITE_META_PIXEL_ID),
  );

/** Never throws and never takes more than a few seconds: the lead is already safe. */
export async function sendLeadEvent(signal: LeadSignal): Promise<void> {
  const token = process.env.META_CAPI_TOKEN;
  const pixel = process.env.META_PIXEL_ID || process.env.VITE_META_PIXEL_ID;
  if (!token || !pixel || !/^\d{8,20}$/.test(pixel)) return;

  const testCode = process.env.META_TEST_EVENT_CODE;
  try {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${pixel}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [buildLeadEvent(signal)],
          ...(testCode ? { test_event_code: testCode } : {}),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!response.ok) {
      console.error(
        "[lead] Meta Conversions API refused the event",
        response.status,
        await response.text(),
      );
    }
  } catch (error) {
    console.error("[lead] Meta Conversions API unreachable", (error as Error).name);
  }
}
