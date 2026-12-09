import { createRoot, hydrateRoot } from "react-dom/client";
import { LEGAL_PRERENDERED, LegalRoot } from "@/pages/LegalRoot";
import { initialLang } from "@/pages/Start";
import "@/index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element in legal.html");

// Prebuilt in English: other languages are drawn from scratch (start-boot.js
// keeps the English HTML hidden for them meanwhile).
const lang = initialLang();
const app = <LegalRoot lang={lang} />;
if (container.firstElementChild !== null && lang === LEGAL_PRERENDERED) {
  hydrateRoot(container, app);
} else {
  container.textContent = "";
  createRoot(container).render(app);
}
