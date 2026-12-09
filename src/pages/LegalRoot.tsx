import { StrictMode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback";
import type { Lang } from "@/data/brief";
import { Legal } from "./Legal";

/** What `/legal` is prebuilt in (see `src/prerender.tsx`). */
export const LEGAL_PRERENDERED: Lang = "en";

/** The whole /legal tree, identical at build time and in the browser. */
export function LegalRoot({ lang }: { lang: Lang }) {
  return (
    <StrictMode>
      <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
        <Legal initial={{ lang }} />
      </ErrorBoundary>
    </StrictMode>
  );
}
