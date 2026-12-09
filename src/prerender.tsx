import { renderToString } from "react-dom/server";
import { LEGAL_PRERENDERED, LegalRoot } from "@/pages/LegalRoot";
import { PRERENDERED, StartRoot } from "@/pages/StartRoot";

/** Called at build time by the `prerender` plugin in `vite.config.ts`, per page. */
export const pages: Record<string, () => string> = {
  "start.html": () => renderToString(<StartRoot initial={PRERENDERED} />),
  "legal.html": () => renderToString(<LegalRoot lang={LEGAL_PRERENDERED} />),
};
