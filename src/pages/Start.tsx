import { type ReactNode, useEffect, useState } from "react";
import { Frame } from "@/components/Frame";
import { StarField } from "@/components/StarField";
import { BriefForm } from "@/components/start/BriefForm";
import { ChoiceGroup } from "@/components/start/ChoiceGroup";
import { PresentationVideo } from "@/components/start/PresentationVideo";
import { Showcase } from "@/components/start/Showcase";
import { TypedText } from "@/components/TypedText";
import { site } from "@/config/site";
import { COPY, LANG_META, LANGS, type Lang, OFFER_IDS, type OfferId } from "@/data/brief";
import { useGlitchBursts } from "@/hooks/useGlitchBursts";
import { useTypingSequence } from "@/hooks/useTypingSequence";

const LANG_KEY = "start-lang";

const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
const isOffer = (value: unknown): value is OfferId => OFFER_IDS.includes(value as OfferId);

/**
 * `?lang=` and `?type=` win, so each ad set can link straight to its own
 * language and offer; then the visitor's last choice, then their browser.
 */
function initialLang(): Lang {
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

function initialOffer(): OfferId {
  const param = new URLSearchParams(window.location.search).get("type");
  return isOffer(param) ? param : "ecommerce";
}

/** The framed step every section of the page sits in. */
function Step({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="animate-summon border border-line bg-black/55 p-4 sm:p-7">
      <h2 className="mb-5 text-xs opacity-80 sm:mb-6 sm:text-sm">
        <span className="glitch" data-text={`● ${label}`}>
          ● {label}
        </span>
      </h2>
      {children}
    </section>
  );
}

/** Title and introduction, typed out again each time the language changes. */
function Intro({ lang }: { lang: Lang }) {
  const copy = COPY[lang];
  const [title, intro] = useTypingSequence([copy.title, copy.intro], true, 18);

  return (
    <header className="py-6 text-center sm:py-10">
      {title && (
        <TypedText
          as="h1"
          line={title}
          className="mx-auto block max-w-3xl font-display text-[clamp(1.7rem,5.2vw,3.6rem)] font-bold leading-[1.15] tracking-[-0.03em] [text-wrap:balance] rtl:tracking-normal"
        />
      )}
      <p className="mx-auto mt-5 min-h-[6.5em] max-w-2xl text-[0.9rem] leading-relaxed opacity-90 sm:mt-7 sm:min-h-[5em] sm:text-[clamp(0.9rem,1.25vw,1.05rem)]">
        {intro && <TypedText line={intro} />}
      </p>
    </header>
  );
}

export function Start() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [offer, setOffer] = useState<OfferId>(initialOffer);
  const copy = COPY[lang];

  useGlitchBursts(true);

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
      <StarField fullScreen={false} scene="home" />
      <Frame hidden={false} />

      {/* Everything scrolls inside the frame; the frame itself never moves. */}
      <div className="scrollbar-hide fixed inset-x-frame-x inset-y-frame-y z-10 select-text overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
        <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-5 sm:px-8 sm:pt-7">
          <nav className="flex animate-summon items-center justify-between gap-4">
            <a
              href="/"
              className="font-display text-xs font-bold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-60 sm:text-sm"
            >
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
                ←
              </span>{" "}
              <span className="glitch" data-text={site.name}>
                {site.name}
              </span>
            </a>

            <ChoiceGroup
              name="lang"
              legend={copy.languageLegend}
              legendClassName="sr-only"
              value={lang}
              onChange={setLang}
              options={LANGS.map((value) => ({
                value,
                lang: value,
                label: (
                  <>
                    <span aria-hidden="true">{LANG_META[value].label}</span>
                    <span className="sr-only">{LANG_META[value].name}</span>
                  </>
                ),
              }))}
              className="flex"
              itemClassName="-ms-px min-w-[3rem] px-3 py-1.5 text-center text-xs sm:min-w-[3.5rem] sm:text-sm"
            />
          </nav>

          <Intro key={lang} lang={lang} />

          <div className="space-y-4 sm:space-y-6">
            <Step label={copy.steps.offer}>
              <ChoiceGroup
                name="offer"
                legend={copy.steps.offer}
                legendClassName="sr-only"
                value={offer}
                onChange={setOffer}
                options={OFFER_IDS.map((value, index) => ({
                  value,
                  label: (
                    <>
                      <span className="text-2xs opacity-60">0{index + 1}</span>
                      <span className="mt-1 font-display text-[0.8rem] font-bold leading-snug sm:text-sm">
                        {copy.offers[value].label}
                      </span>
                    </>
                  ),
                }))}
                className="grid grid-cols-2 gap-2 lg:grid-cols-4"
                itemClassName="min-h-[4.75rem] justify-between px-3 py-3 sm:px-4"
              />
              <p
                key={`${lang}-${offer}`}
                className="mt-4 animate-summon text-sm leading-relaxed opacity-80"
              >
                {copy.offers[offer].pitch}
              </p>
            </Step>

            <Step label={copy.steps.video}>
              <PresentationVideo
                offer={offer}
                offerLabel={copy.offers[offer].label}
                soonLabel={copy.videoSoon}
              />
            </Step>

            <Step label={copy.steps.showcase}>
              <Showcase offer={offer} emptyLabel={copy.showcaseEmpty} visitLabel={copy.visit} />
            </Step>

            <Step label={copy.steps.details}>
              <BriefForm lang={lang} offer={offer} />
            </Step>
          </div>

          <p dir="ltr" className="mt-10 text-center text-2xs opacity-50">
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </div>
    </main>
  );
}
