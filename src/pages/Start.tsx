import { type ReactNode, useEffect, useState } from "react";
import { Frame } from "@/components/Frame";
import { StarField } from "@/components/StarField";
import { BriefForm } from "@/components/start/BriefForm";
import { ChoiceGroup } from "@/components/start/ChoiceGroup";
import { CookieBanner } from "@/components/start/CookieBanner";
import { LanguageSwitch } from "@/components/start/LanguageSwitch";
import { PresentationVideo } from "@/components/start/PresentationVideo";
import { ServiceDetails } from "@/components/start/ServiceDetails";
import { Showcase } from "@/components/start/Showcase";
import { TypedText } from "@/components/TypedText";
import { site } from "@/config/site";
import { COPY, LANG_META, LANGS, type Lang, OFFER_IDS, type OfferId } from "@/data/brief";
import { LEGAL_COPY } from "@/data/legal";
import { useGlitchBursts } from "@/hooks/useGlitchBursts";
import { useTypingSequence } from "@/hooks/useTypingSequence";
import {
  bannerNeeded,
  type Consent,
  clearConsent,
  privacySignal,
  saveConsent,
  storedConsent,
  visitorCountry,
} from "@/lib/consent";
import { startPixel } from "@/lib/pixel";

const LANG_KEY = "start-lang";

const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
const isOffer = (value: unknown): value is OfferId => OFFER_IDS.includes(value as OfferId);

/**
 * `?lang=` and `?type=` win, so each ad set can link straight to its own
 * language and offer; then the visitor's last choice, then their browser.
 */
export function initialLang(): Lang {
  const param = new URLSearchParams(window.location.search).get("lang");
  if (isLang(param)) return param;
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (isLang(stored)) return stored;
  } catch {
    // Storage can be blocked (private mode, in-app browsers) — fall through.
  }
  const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
  return isLang(browser) ? browser : "en";
}

export function initialOffer(): OfferId {
  const param = new URLSearchParams(window.location.search).get("type");
  return isOffer(param) ? param : "ecommerce";
}

type StepProps = { index: number; title: string; children: ReactNode };

/**
 * One section of the page. On phones it is open space under a clear heading —
 * a frame inside the site frame would crowd a 390px screen. From `sm` up it
 * becomes a white framed panel.
 */
function Step({ index, title, children }: StepProps) {
  return (
    <section className="sm:border sm:border-line sm:bg-black sm:p-8">
      <h2 className="mb-6 flex items-baseline gap-3">
        <span aria-hidden="true" className="text-xs tabular-nums opacity-50">
          0{index}
        </span>
        <span className="font-display text-[1.05rem] font-bold leading-snug sm:text-lg">
          {title}
        </span>
      </h2>
      {children}
    </section>
  );
}

/**
 * The title types itself out over an invisible copy of the finished line, so
 * the box never changes size while typing — a growing heading would make the
 * browser lay out the whole form again on every keystroke.
 */
function Intro({ lang }: { lang: Lang }) {
  const copy = COPY[lang];
  const [title] = useTypingSequence([copy.title], true, 22);

  return (
    <header className="pb-10 pt-10 text-center sm:pb-12 sm:pt-12">
      <h1 className="relative mx-auto max-w-3xl font-display text-[clamp(1.75rem,7.2vw,3.6rem)] font-bold leading-[1.15] tracking-[-0.03em] [text-wrap:balance] rtl:tracking-normal">
        <span aria-hidden="true" className="invisible">
          {copy.title}
        </span>
        <span className="absolute inset-0 [contain:layout_paint]">
          {title && <TypedText line={title} />}
        </span>
      </h1>
    </header>
  );
}

type StartProps = {
  /** Fixed by the caller in the browser and at build time; read from the URL otherwise. */
  initial?: { lang: Lang; offer: OfferId };
};

export function Start({ initial }: StartProps) {
  const [lang, setLang] = useState<Lang>(() => initial?.lang ?? initialLang());
  const [offer, setOffer] = useState<OfferId>(() => initial?.offer ?? initialOffer());
  const copy = COPY[lang];

  useGlitchBursts(true);

  // `start-boot.js` hides the prebuilt page from visitors who need another
  // language or offer; their version is on screen now.
  useEffect(() => {
    document.documentElement.classList.remove("start-pending");
  }, []);

  // Advertising consent: Algeria runs the pixel without asking, everyone else
  // chooses first. `null` while the visitor's country is being looked up.
  const [consentAsked, setConsentAsked] = useState<boolean | null>(null);
  const [consent, setConsent] = useState<Consent | null>(null);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const country = await visitorCountry();
      if (cancelled) return;
      // A browser-wide "do not share" signal is a refusal, wherever the visitor is.
      if (privacySignal()) {
        setConsentAsked(false);
        setConsent("denied");
        return;
      }
      const ask = bannerNeeded(country);
      setConsentAsked(ask);
      setConsent(ask ? storedConsent() : "granted");
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const adsAllowed = consent === "granted";

  // The pixel waits for the page to be idle: it must never cost the first paint.
  useEffect(() => {
    if (!adsAllowed) return;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(startPixel, 1500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, [adsAllowed]);

  const choose = (value: Consent) => {
    saveConsent(value);
    // Meta's script can't be unloaded: a withdrawn consent takes a fresh page.
    if (value === "denied" && window.fbq) window.location.reload();
    // The page is already loaded: an accepted pixel starts now, so a brief sent
    // right away is still measured in the browser.
    if (value === "granted") startPixel();
    setConsent(value);
  };
  const reopenBanner = () => {
    clearConsent();
    setConsent(null);
  };
  const legal = LEGAL_COPY[lang];
  const legalHref = (section: string) => `/legal?lang=${lang}#${section}`;

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = LANG_META[lang].dir;
    document.title = copy.documentTitle;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Not being able to remember the choice is harmless.
    }
  }, [lang, copy.documentTitle]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    url.searchParams.set("type", offer);
    window.history.replaceState(null, "", url);
  }, [lang, offer]);

  return (
    <main className="h-full overflow-clip bg-bg text-fg">
      <StarField fullScreen={false} scene="home" lite />
      <Frame hidden={false} />

      {/* Everything scrolls inside the frame; the frame itself never moves. */}
      <div className="scrollbar-hide fixed inset-x-frame-x inset-y-frame-y z-10 select-text overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-5 sm:px-8 sm:pt-7">
          <nav className="flex items-center justify-between gap-4">
            {/* The portfolio's own Home button, sized to line up with the language switch. */}
            <a
              href="/"
              className="flex h-[2.875rem] min-w-[4.5rem] items-center justify-center border border-line px-4 text-xs font-normal tracking-wide text-fg transition-opacity duration-200 hover:opacity-60 sm:text-sm"
            >
              <span className="glitch" data-text={copy.back}>
                {copy.back}
              </span>
            </a>

            <LanguageSwitch value={lang} onChange={setLang} legend={copy.languageLegend} />
          </nav>

          <Intro key={lang} lang={lang} />

          <div className="space-y-16 sm:space-y-6">
            <Step index={1} title={copy.steps.offer}>
              <ChoiceGroup
                name="offer"
                legend={copy.steps.offer}
                legendClassName="sr-only"
                value={offer}
                onChange={setOffer}
                options={OFFER_IDS.map((value) => ({
                  value,
                  label: (
                    <>
                      <span className="font-display text-[0.95rem] font-bold leading-snug">
                        {copy.offers[value].label}
                      </span>
                      <span className="mt-1.5 text-xs leading-relaxed opacity-70">
                        {copy.offers[value].pitch}
                      </span>
                    </>
                  ),
                }))}
                className="grid gap-2.5 sm:grid-cols-2"
                itemClassName="min-h-[5rem] px-4 py-3.5"
              />
            </Step>

            <Step index={2} title={copy.steps.video}>
              <PresentationVideo
                offer={offer}
                offerLabel={copy.offers[offer].label}
                soonLabel={copy.videoSoon}
              />
            </Step>

            <Step index={3} title={copy.steps.showcase}>
              <Showcase offer={offer} emptyLabel={copy.showcaseEmpty} visitLabel={copy.visit} />
            </Step>

            <Step index={4} title={copy.steps.details}>
              <BriefForm lang={lang} offer={offer} adConsent={adsAllowed} />
            </Step>
          </div>

          {/* About me, then what the selected offer includes. */}
          <section className="mt-16 sm:mt-6 sm:border sm:border-line sm:bg-black sm:p-8">
            <p className="text-[0.95rem] leading-relaxed opacity-85 sm:text-base">{copy.intro}</p>
          </section>

          <section className="mt-16 sm:mt-6 sm:border sm:border-line sm:bg-black sm:p-8">
            <ServiceDetails lang={lang} offer={offer} offerLabel={copy.offers[offer].label} />
          </section>

          <nav
            aria-label={legal.title}
            className="mt-14 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs opacity-70"
          >
            {(["notice", "terms", "privacy", "cookies"] as const).map((section) => (
              <a key={section} href={legalHref(section)} className="hover:opacity-60">
                {legal.footer[section]}
              </a>
            ))}
            {consentAsked && consent !== null && (
              <button type="button" onClick={reopenBanner} className="hover:opacity-60">
                {legal.footer.settings}
              </button>
            )}
          </nav>

          {/* The year is the build's in the prebuilt HTML; the browser corrects it. */}
          <p dir="ltr" className="mt-6 text-center text-2xs opacity-50" suppressHydrationWarning>
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </div>

      {consentAsked && consent === null && (
        <CookieBanner
          copy={legal.banner}
          moreHref={legalHref("cookies")}
          onAccept={() => choose("granted")}
          onDecline={() => choose("denied")}
        />
      )}
    </main>
  );
}
