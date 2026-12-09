/// <reference types="vite/client" />

/** Canonical origin, injected at build time from `SITE_URL` in vite.config.ts. */
declare const __SITE_URL__: string;

interface ImportMetaEnv {
  /** Cloudflare Turnstile site key (public). Unset = no CAPTCHA widget. */
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}
