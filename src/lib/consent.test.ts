import { afterEach, describe, expect, it } from "vitest";
import { bannerNeeded, saveConsent, storedConsent } from "./consent";

afterEach(() => window.localStorage.clear());

describe("consent", () => {
  it("asks everyone outside Algeria, and anyone whose country is unknown", () => {
    expect(bannerNeeded("DZ")).toBe(false);
    expect(bannerNeeded("FR")).toBe(true);
    expect(bannerNeeded("US")).toBe(true);
    expect(bannerNeeded(null, "Europe/Paris")).toBe(true);
    expect(bannerNeeded(null, "")).toBe(true);
  });

  it("falls back to the Algerian time zone when the lookup fails", () => {
    expect(bannerNeeded(null, "Africa/Algiers")).toBe(false);
  });

  it("asks again after about six months", () => {
    saveConsent("granted");
    expect(storedConsent()).toBe("granted");
    expect(storedConsent(Date.now() + 200 * 24 * 60 * 60 * 1000)).toBeNull();
  });

  it("ignores a tampered or broken stored value", () => {
    window.localStorage.setItem("ads-consent", '{"value":"yes","at":1}');
    expect(storedConsent()).toBeNull();
    window.localStorage.setItem("ads-consent", "not json");
    expect(storedConsent()).toBeNull();
  });
});
