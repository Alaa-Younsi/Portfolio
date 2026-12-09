import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COPY, OFFER_IDS } from "@/data/brief";
import { SERVICE_COPY } from "@/data/services";
import bootScript from "../../public/start-boot.js?raw";
import startHtml from "../../start.html?raw";
import { LEGAL_PRERENDERED, LegalRoot } from "./LegalRoot";
import { initialLang, initialOffer } from "./Start";
import { PRERENDERED, StartRoot } from "./StartRoot";

beforeEach(() => {
  window.history.replaceState(null, "", "/start");
  window.localStorage.clear();
  document.documentElement.className = "";
});

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.className = "";
  document.documentElement.dir = "";
});

describe("prebuilt /start", () => {
  it("attaches to the build's HTML without a mismatch", async () => {
    const html = renderToString(<StartRoot initial={PRERENDERED} />);
    expect(html).toContain(COPY.en.steps.details);
    expect(html).toContain(SERVICE_COPY.en.offers.ecommerce.summary);

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const app = hydrateRoot(container, <StartRoot initial={PRERENDERED} />, {
      onRecoverableError,
    });
    await act(async () => {});

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // The visitor's own dates replace the blank boxes once attached.
    expect(container.querySelector<HTMLInputElement>('input[name="day"]')?.value).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
    act(() => app.unmount());
    container.remove();
  });

  it("attaches to the prebuilt /legal page without a mismatch", async () => {
    const html = renderToString(<LegalRoot lang={LEGAL_PRERENDERED} />);
    expect(html).toContain("Law No. 22-23 of 18 December 2022");

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const app = hydrateRoot(container, <LegalRoot lang={LEGAL_PRERENDERED} />, {
      onRecoverableError,
    });
    await act(async () => {});

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    act(() => app.unmount());
    container.remove();
  });

  it.each([
    ["", "en", "ecommerce"],
    ["?type=vitrine", "en", "vitrine"],
    ["?lang=fr&type=software", "fr", "software"],
    ["?lang=ar&type=nope", "ar", "ecommerce"],
    ["?lang=de", "en", "ecommerce"],
  ])("start-boot.js agrees with the app for %s", (search, lang, offer) => {
    window.history.replaceState(null, "", `/start${search}`);
    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");

    new Function(bootScript)();

    expect([initialLang(), initialOffer()]).toEqual([lang, offer]);
    expect(document.documentElement.lang).toBe(lang);
    const prebuilt = lang === PRERENDERED.lang && offer === PRERENDERED.offer;
    expect(document.documentElement.classList.contains("start-pending")).toBe(!prebuilt);
  });

  it("describes every service in the structured data", () => {
    const json = startHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    const graph = (JSON.parse(json ?? "{}") as { "@graph": Record<string, unknown>[] })["@graph"];
    const business = graph.find((node) => node["@type"] === "ProfessionalService") as {
      hasOfferCatalog: {
        itemListElement: { itemOffered: { name: string; description: string } }[];
      };
    };
    expect(business.hasOfferCatalog.itemListElement.map((offer) => offer.itemOffered)).toEqual(
      OFFER_IDS.map((id) =>
        expect.objectContaining({
          name: COPY.en.offers[id].label,
          description: SERVICE_COPY.en.offers[id].summary,
        }),
      ),
    );
  });
});
