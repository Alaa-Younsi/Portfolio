import { renderToString } from "react-dom/server";
import { PRERENDERED, StartRoot } from "@/pages/StartRoot";

/** Called at build time by the `prerender` plugin in `vite.config.ts`. */
export function render(): string {
  return renderToString(<StartRoot initial={PRERENDERED} />);
}
