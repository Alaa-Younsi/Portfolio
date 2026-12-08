import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback";
import { Start } from "@/pages/Start";
import "@/index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element in start.html");

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      <Start />
    </ErrorBoundary>
  </StrictMode>,
);
