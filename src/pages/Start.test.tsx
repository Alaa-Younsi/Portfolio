import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SHOWCASE } from "@/data/brief";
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

  it("refuses to send an incomplete brief", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Start />);

    fireEvent.click(screen.getByRole("button", { name: /Send my request/ }));

    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Please choose a budget range.")).toBeInTheDocument();
    expect(screen.getByText("Please pick a day and a time for the call.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the brief with the chosen website type and confirms it", async () => {
    const fetchMock = vi.fn(async () => new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Start />);

    fireEvent.click(screen.getByRole("radio", { name: /Software/ }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Karim Benali" } });
    fireEvent.change(screen.getByLabelText("Phone number (WhatsApp)"), {
      target: { value: "0696 28 15 00" },
    });
    const budget = screen.getByRole("group", { name: "Estimated budget for this project" });
    fireEvent.click(within(budget).getAllByRole("radio")[3] as HTMLElement);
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
      budget: "dzd-4",
      hour: 12,
    });
    expect(screen.getByRole("status")).toHaveTextContent("Request received");
  });

  it("always offers WhatsApp", () => {
    render(<Start />);
    const link = screen.getByRole("link", { name: /Prefer WhatsApp/ });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/213696281500\?text=/);
  });
});
