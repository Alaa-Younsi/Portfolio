import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SHOWCASE } from "@/data/brief";
import { SERVICE_COPY } from "@/data/services";
import { Start } from "./Start";

function stubReducedMotion(): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

beforeEach(() => {
  stubReducedMotion();
  window.history.replaceState(null, "", "/start?lang=en");
  Element.prototype.scrollIntoView = vi.fn();
  // The country lookup is cached per session; most tests visit from Algeria.
  window.sessionStorage.setItem("visitor-country", "DZ");
  window.localStorage.removeItem("ads-consent");
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.dir = "";
});

describe("Start", () => {
  it("switches language, including right-to-left Arabic", () => {
    render(<Start />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Let's build your unique website" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Français" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Construisons votre site web unique" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "العربية" }));
    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("ar");
    expect(window.location.search).toContain("lang=ar");
  });

  it("shows the websites built in the chosen field", () => {
    render(<Start />);
    fireEvent.click(screen.getByRole("radio", { name: /Showcase website/ }));

    for (const item of SHOWCASE.vitrine) {
      expect(
        screen.getByRole("link", { name: `Visit ${item.title} (opens in a new tab)` }),
      ).toHaveAttribute("href", item.url);
    }
    expect(window.location.search).toContain("type=vitrine");
  });

  it("details what the chosen offer includes", () => {
    render(<Start />);
    expect(
      screen.getByRole("heading", { level: 2, name: "What your e-commerce platform includes" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /^Software/ }));
    expect(
      screen.getByRole("heading", { level: 2, name: "What your software includes" }),
    ).toBeInTheDocument();
    for (const label of ["Stack", "Features", "Security", "SEO", "Performance"]) {
      expect(screen.getByRole("heading", { level: 3, name: label })).toBeInTheDocument();
    }
    expect(screen.getByText(SERVICE_COPY.en.offers.software.security[1] ?? "")).toBeInTheDocument();
  });

  it("refuses to send an incomplete brief", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Start />);

    fireEvent.click(screen.getByRole("button", { name: /Send my request/ }));

    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your estimated budget.")).toBeInTheDocument();
    expect(screen.getByText("Please pick a day and a time for the call.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the brief with the chosen website type and confirms it", async () => {
    const fetchMock = vi.fn(async () => new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Start />);
    await act(async () => {}); // the visitor's country is known (cached: Algeria)

    fireEvent.click(screen.getByRole("radio", { name: /Software/ }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Karim Benali" } });
    fireEvent.change(screen.getByLabelText("Phone number (WhatsApp)"), {
      target: { value: "0696 28 15 00" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "€" }));
    const budget = screen.getByLabelText("Estimated budget for this project");
    // Separators and letters are dropped; the field shows the amount grouped.
    fireEvent.change(budget, { target: { value: "3,5k00" } });
    expect(budget).toHaveValue("3,500");
    const day = screen.getByRole("group", { name: "Day" });
    fireEvent.click(within(day).getAllByRole("radio")[0] as HTMLElement);
    const time = screen.getByRole("group", { name: "Time" });
    fireEvent.click(within(time).getAllByRole("radio")[2] as HTMLElement);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Send my request/ }));
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/lead");
    expect(JSON.parse(String(init.body))).toMatchObject({
      lang: "en",
      offer: "software",
      name: "Karim Benali",
      currency: "eur",
      amount: 3500,
      hour: 12,
      adConsent: true,
    });
    expect(screen.getByRole("status")).toHaveTextContent("Request received");
  });

  it("asks visitors outside Algeria before any advertising cookie", async () => {
    window.sessionStorage.setItem("visitor-country", "FR");
    render(<Start />);

    const banner = await screen.findByRole("region", { name: "Cookies" });
    expect(window.fbq).toBeUndefined();
    fireEvent.click(within(banner).getByRole("button", { name: "Decline" }));

    expect(screen.queryByRole("region", { name: "Cookies" })).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("ads-consent") ?? "{}")).toMatchObject({
      value: "denied",
    });
    // The choice can be changed later from the footer.
    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(await screen.findByRole("region", { name: "Cookies" })).toBeInTheDocument();
  });

  it("treats Global Privacy Control as a refusal, without asking", async () => {
    window.sessionStorage.setItem("visitor-country", "US");
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
    try {
      render(<Start />);
      await act(async () => {});
      expect(screen.queryByRole("region", { name: "Cookies" })).not.toBeInTheDocument();
      expect(window.fbq).toBeUndefined();
    } finally {
      Reflect.deleteProperty(navigator, "globalPrivacyControl");
    }
  });

  it("does not show the banner in Algeria", async () => {
    render(<Start />);
    await act(async () => {});
    expect(screen.queryByRole("region", { name: "Cookies" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cookie settings" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "href",
      "/legal?lang=en#privacy",
    );
  });

  it("always offers WhatsApp", () => {
    render(<Start />);
    const link = screen.getByRole("link", { name: /Prefer WhatsApp/ });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/213696281500\?text=/);
  });
});
