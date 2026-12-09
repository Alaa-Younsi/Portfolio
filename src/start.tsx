import { createRoot, hydrateRoot } from "react-dom/client";
import { startPixel } from "@/lib/pixel";
import { initialLang, initialOffer } from "@/pages/Start";
import { PRERENDERED, StartRoot } from "@/pages/StartRoot";
import "@/index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element in start.html");

const initial = { lang: initialLang(), offer: initialOffer() };
const app = <StartRoot initial={initial} />;

// start.html ships the page prebuilt in English for the e-commerce offer.
// Visitors who get exactly that keep the HTML and React attaches to it; for
// anyone else (another language or offer) `start-boot.js` kept it hidden, and
// React draws their version from scratch.
const prebuilt = container.firstElementChild !== null;
if (prebuilt && initial.lang === PRERENDERED.lang && initial.offer === PRERENDERED.offer) {
  hydrateRoot(container, app);
} else {
  container.textContent = "";
  createRoot(container).render(app);
}

// The pixel waits for the page to be idle: it must never cost the first paint.
window.addEventListener("load", () => setTimeout(startPixel, 1500), { once: true });
