import { StrictMode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback";
import type { Lang, OfferId } from "@/data/brief";
import { Start } from "./Start";

export type StartInitial = { lang: Lang; offer: OfferId };

/** What `/start` is prebuilt as (see `src/prerender.tsx`). */
export const PRERENDERED: StartInitial = { lang: "en", offer: "ecommerce" };

/**
 * The whole /start tree. The build and the browser must render the exact
 * same tree, or React's generated ids would not line up when it attaches.
 */
export function StartRoot({ initial }: { initial: StartInitial }) {
  return (
    <StrictMode>
      <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
        <Start initial={initial} />
      </ErrorBoundary>
    </StrictMode>
  );
}
