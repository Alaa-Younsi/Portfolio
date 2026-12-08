import { BOOKING_WINDOW_DAYS, LANG_META, type Lang, type SlotHour } from "@/data/brief";

/**
 * Meeting slots live in Algiers time (UTC+1 all year — Algeria has no DST), the
 * same convention `api/lead.ts` validates against. Visitors see each slot in
 * their own time zone.
 */
const ALGIERS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/** Today's calendar date in Algiers, YYYY-MM-DD. */
export function algiersToday(now: Date): string {
  return new Date(now.getTime() + ALGIERS_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Every bookable day: tomorrow onwards — the same day is never offered. */
export function bookableDays(now: Date): string[] {
  const today = algiersToday(now);
  return Array.from({ length: BOOKING_WINDOW_DAYS }, (_, index) => addDays(today, index + 1));
}

export function slotInstant(date: string, hour: SlotHour): Date {
  return new Date(Date.parse(`${date}T00:00:00Z`) + hour * HOUR_MS - ALGIERS_OFFSET_MS);
}

let timeZone: string | null | undefined;

export function visitorTimeZone(): string | null {
  if (timeZone !== undefined) return timeZone;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    timeZone = null;
  }
  return timeZone;
}

/** True when the visitor's clock reads the same as Algiers at that instant. */
export function sameAsAlgiers(instant: Date): boolean {
  return instant.getTimezoneOffset() === -60;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/**
 * Building an Intl.DateTimeFormat costs far more than using one, and the
 * booking grid formats ~70 labels per render — so each one is built once.
 */
const formatter = (lang: Lang, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = `${lang}|${JSON.stringify(options)}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat(LANG_META[lang].locale, { hourCycle: "h23", ...options });
    formatters.set(key, cached);
  }
  return cached;
};

/** Weekday + day + month for a day chip. The date is a calendar day, so read it in UTC. */
export function dayParts(
  lang: Lang,
  date: string,
): { weekday: string; day: string; month: string } {
  const instant = new Date(`${date}T12:00:00Z`);
  const get = (options: Intl.DateTimeFormatOptions) =>
    formatter(lang, { timeZone: "UTC", ...options }).format(instant);
  return {
    weekday: get({ weekday: "short" }),
    day: get({ day: "numeric" }),
    month: get({ month: "short" }),
  };
}

/** A slot's start in the visitor's own clock, e.g. "15:00". */
export function localTime(lang: Lang, instant: Date): string {
  return formatter(lang, { hour: "2-digit", minute: "2-digit" }).format(instant);
}

export function algiersTime(lang: Lang, hour: SlotHour): string {
  return formatter(lang, { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, 0, 1, hour)),
  );
}

/** "Thu 10 Dec, 15:00" in the visitor's clock — used in the confirmation. */
export function slotSummary(lang: Lang, instant: Date): string {
  return formatter(lang, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(instant);
}
