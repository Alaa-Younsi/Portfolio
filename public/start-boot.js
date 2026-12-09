// Runs before /start paints. The page ships prebuilt in English for the
// e-commerce offer; a visitor who will see another language or offer gets it
// hidden until React has drawn theirs, instead of a flash of the wrong one.
// Mirrors initialLang() / initialOffer() in src/pages/Start.tsx (tested).
(() => {
  const langs = ["en", "fr", "ar"];
  const offers = ["ecommerce", "vitrine", "software", "platform"];
  const query = new URLSearchParams(location.search);
  let lang = query.get("lang");
  if (!langs.includes(lang)) {
    try {
      lang = localStorage.getItem("start-lang");
    } catch {
      lang = null;
    }
  }
  if (!langs.includes(lang)) lang = (navigator.language || "en").slice(0, 2).toLowerCase();
  if (!langs.includes(lang)) lang = "en";
  const offer = offers.includes(query.get("type")) ? query.get("type") : "ecommerce";
  const root = document.documentElement;
  if (lang !== "en" || offer !== "ecommerce") root.classList.add("start-pending");
  if (lang === "ar") root.dir = "rtl";
  root.lang = lang;
})();
