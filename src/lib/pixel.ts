/**
 * Meta Pixel for the /start ad landing page. Off until `VITE_META_PIXEL_ID`
 * is set at build time. The base code is rebuilt here as a module instead of
 * Meta's inline snippet, so the CSP keeps `script-src 'self'` with no
 * `'unsafe-inline'` and no hash to maintain.
 */
const PIXEL_ID: string = import.meta.env.VITE_META_PIXEL_ID ?? "";
const ENABLED = /^\d{8,20}$/.test(PIXEL_ID);

type Fbq = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  callMethod?: (...args: unknown[]) => void;
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let started = false;

export function startPixel(): void {
  if (!ENABLED || started || typeof window === "undefined") return;
  started = true;
  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as Fbq;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(script);
  }
  window.fbq?.("init", PIXEL_ID);
  window.fbq?.("track", "PageView");
}

type PixelEvent = "ViewContent" | "Lead" | "Contact" | "Schedule";

/** `eventId` lets a later Conversions API event be de-duplicated against this one. */
export function trackPixel(
  event: PixelEvent,
  params: Record<string, string | number> = {},
  eventId?: string,
): void {
  if (!ENABLED || !window.fbq) return;
  window.fbq("track", event, params, eventId ? { eventID: eventId } : undefined);
}
