import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Lang } from "@/data/brief";

/**
 * Cloudflare Turnstile, the privacy-friendly CAPTCHA. Off until
 * `VITE_TURNSTILE_SITE_KEY` is set at build time (the API then also needs
 * `TURNSTILE_SECRET_KEY`). Rendered "interaction-only": almost every visitor
 * never sees it, and it only asks for a click when Cloudflare is unsure.
 */
const SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "";
export const TURNSTILE_ENABLED = SITE_KEY !== "";

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  getResponse: (id: string) => string | undefined;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile"));
    script.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.append(script);
  });
  return loading;
}

export type TurnstileHandle = {
  token: () => string;
  /** The token, waiting up to `ms` for the invisible check to finish. */
  waitToken: (ms: number) => Promise<string>;
  reset: () => void;
};

export const Turnstile = forwardRef<TurnstileHandle, { lang: Lang }>(function Turnstile(
  { lang },
  ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const api = useRef<TurnstileApi | null>(null);

  useImperativeHandle(ref, () => ({
    token: () => (widget.current && api.current?.getResponse(widget.current)) || "",
    waitToken: async (ms: number) => {
      const read = () => (widget.current && api.current?.getResponse(widget.current)) || "";
      const until = performance.now() + ms;
      // A visitor can fill the form faster than the check runs: wait instead
      // of sending without a token and getting a 403.
      while (read() === "" && performance.now() < until) {
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      return read();
    },
    reset: () => {
      if (widget.current) api.current?.reset(widget.current);
    },
  }));

  useEffect(() => {
    const el = box.current;
    if (!TURNSTILE_ENABLED || !el) return;
    let cancelled = false;
    const mount = async () => {
      try {
        const turnstile = await loadTurnstile();
        if (cancelled) return;
        api.current = turnstile;
        widget.current = turnstile.render(el, {
          sitekey: SITE_KEY,
          theme: "dark",
          appearance: "interaction-only",
          language: lang,
          action: "brief",
        });
      } catch {
        // Blocked by an extension or offline: the server answers 403 and the
        // visitor still has the WhatsApp button.
      }
    };
    // Load only once the form is close: the script never competes with the
    // intro and the video for a phone's bandwidth.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void mount();
      },
      { rootMargin: "800px 0px" },
    );
    // Watch the parent: the box itself is display:none while empty (empty:hidden),
    // and a hidden element never intersects, so the script would never load.
    observer.observe(el.parentElement ?? el);
    return () => {
      cancelled = true;
      observer.disconnect();
      if (widget.current) api.current?.remove(widget.current);
      widget.current = null;
    };
  }, [lang]);

  if (!TURNSTILE_ENABLED) return null;
  return <div ref={box} className="flex justify-center empty:hidden" />;
});
