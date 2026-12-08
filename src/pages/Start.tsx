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
    <header className="pb-12 pt-10 text-center sm:pb-14 sm:pt-12">
      <h1 className="relative mx-auto max-w-3xl font-display text-[clamp(1.75rem,7.2vw,3.6rem)] font-bold leading-[1.15] tracking-[-0.03em] [text-wrap:balance] rtl:tracking-normal">
        <span aria-hidden="true" className="invisible">
          {copy.title}
        </span>
        <span className="absolute inset-0 [contain:layout_paint]">
          {title && <TypedText line={title} />}
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl animate-summon text-[0.95rem] leading-relaxed opacity-85 [animation-delay:250ms] sm:mt-7 sm:text-base">
        {copy.intro}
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
      <StarField fullScreen={false} scene="home" lite />
      <Frame hidden={false} />

      {/* Everything scrolls inside the frame; the frame itself never moves. */}
      <div className="scrollbar-hide fixed inset-x-frame-x inset-y-frame-y z-10 select-text overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-5 sm:px-8 sm:pt-7">
          <nav className="flex items-center justify-between gap-4">
            <a
              href="/"
              className="flex min-h-11 items-center gap-2 font-display text-xs font-bold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-60 sm:text-sm"
            >
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
                ←
              </span>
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
              itemClassName="-ms-px min-h-11 min-w-[3rem] px-3 text-center text-xs sm:min-w-[3.5rem] sm:text-sm"
            />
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
              <BriefForm lang={lang} offer={offer} />
            </Step>
          </div>

          <p dir="ltr" className="mt-14 text-center text-2xs opacity-50">
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </div>
    </main>
  );
}
