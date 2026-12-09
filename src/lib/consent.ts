/**
 * Advertising consent for the /start page. Visitors in Algeria are not asked
 * (the owner's choice for his home market); everyone else decides through the
 * cookie banner before the Meta pixel loads or the server reports their lead.
 */

export type Consent = "granted" | "denied";

const KEY = "ads-consent";
const COUNTRY_KEY = "visitor-country";
/** Ask again after about 6 months, as European regulators recommend. */
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;
/** Countries where the pixel runs without asking. */
export const NO_BANNER_COUNTRIES: readonly string[] = ["DZ"];

export function storedConsent(now: number = Date.now()): Consent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const { value, at } = JSON.parse(raw) as { value?: unknown; at?: unknown };
    if ((value !== "granted" && value !== "denied") || typeof at !== "number") return null;
    return now - at < MAX_AGE_MS ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: Consent): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
  } catch {
    // Blocked storage: the choice holds for this visit only.
  }
}

export function clearConsent(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing stored, nothing to clear.
  }
}

/** Two-letter country code, or null when unknown (treated as "ask"). */
export async function visitorCountry(): Promise<string | null> {
  try {
    const cached = window.sessionStorage.getItem(COUNTRY_KEY);
    if (cached) return cached === "?" ? null : cached;
  } catch {
    // No session storage: ask the server every time.
  }
  let country: string | null = null;
  try {
    const response = await fetch("/api/geo", { cache: "no-store" });
    if (response.ok) {
      const body = (await response.json()) as { country?: unknown };
      if (typeof body.country === "string" && /^[A-Z]{2}$/.test(body.country)) {
        country = body.country;
      }
    }
  } catch {
    // Offline or blocked: unknown.
  }
  try {
    window.sessionStorage.setItem(COUNTRY_KEY, country ?? "?");
  } catch {
    // Fine: it is only a cache.
  }
  return country;
}

export const bannerNeeded = (country: string | null): boolean =>
  country === null || !NO_BANNER_COUNTRIES.includes(country);
