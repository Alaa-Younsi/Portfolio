import { useEffect, useState } from "react";
import { Frame } from "@/components/Frame";
import { StarField } from "@/components/StarField";
import { LanguageSwitch } from "@/components/start/LanguageSwitch";
import { site } from "@/config/site";
import { COPY, LANG_META, type Lang } from "@/data/brief";
import { LEGAL_COPY, LEGAL_SECTION_IDS, LEGAL_UPDATED, type LegalBlock } from "@/data/legal";
import { bannerNeeded, clearConsent, visitorCountry } from "@/lib/consent";
import { initialLang } from "@/pages/Start";

const LANG_KEY = "start-lang";

function Block({ block }: { block: LegalBlock }) {
  return (
    <div>
      {block.heading && <h3 className="mb-2 text-sm font-semibold">{block.heading}</h3>}
      {block.paragraphs?.map((text) => (
        <p key={text} className="mb-3 text-sm leading-relaxed opacity-85">
          {text}
        </p>
      ))}
      {block.items && (
        <ul className="mb-3 space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-relaxed">
              <span aria-hidden="true" className="opacity-50">
                +
              </span>
              <span className="opacity-85">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type LegalProps = {
  /** Fixed by the caller in the browser and at build time; read from the URL otherwise. */
  initial?: { lang: Lang };
};

/** /legal — legal notice, terms, privacy policy and cookies, in three languages. */
export function Legal({ initial }: LegalProps) {
  const [lang, setLang] = useState<Lang>(() => initial?.lang ?? initialLang());
  const copy = LEGAL_COPY[lang];
  const [asksConsent, setAsksConsent] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove("start-pending");
    // The page may have been drawn after load: honour #privacy and friends.
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
    let cancelled = false;
    void visitorCountry().then((country) => {
      if (!cancelled) setAsksConsent(bannerNeeded(country));
    });
    return () => {
      cancelled = true;
    };
  }, []);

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
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState(null, "", url);
  }, [lang, copy.documentTitle]);

  const updated = new Intl.DateTimeFormat(LANG_META[lang].locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${LEGAL_UPDATED}T12:00:00Z`));

  return (
    <main className="h-full overflow-clip bg-bg text-fg">
      <StarField fullScreen={false} scene="home" lite />
      <Frame hidden={false} />

      <div className="scrollbar-hide fixed inset-x-frame-x inset-y-frame-y z-10 select-text overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-5 pb-20 pt-5 sm:px-8 sm:pt-7">
          <nav className="flex items-center justify-between gap-4">
            <a
              href={`/start?lang=${lang}`}
              className="flex h-[2.875rem] items-center justify-center border border-line px-4 text-xs tracking-wide transition-opacity duration-200 hover:opacity-60 sm:text-sm"
            >
              <span aria-hidden="true" className="me-2 inline-block rtl:-scale-x-100">
                ←
              </span>
              {copy.backToBooking}
            </a>
            <LanguageSwitch value={lang} onChange={setLang} legend={COPY[lang].languageLegend} />
          </nav>

          <header className="pb-8 pt-10 sm:pt-12">
            <h1 className="font-display text-[clamp(1.6rem,6vw,2.6rem)] font-bold leading-tight tracking-[-0.02em] rtl:tracking-normal">
              {copy.title}
            </h1>
            <p className="mt-3 text-xs opacity-60" suppressHydrationWarning>
              {copy.updated(updated)}
            </p>
          </header>

          <nav aria-label={copy.contents} className="mb-12 sm:mb-6">
            <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {LEGAL_SECTION_IDS.map((id, index) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="flex h-full min-h-[3rem] items-center gap-2 border border-white/35 px-3 py-2 text-xs transition-colors duration-200 hover:border-line hover:bg-fg hover:text-bg"
                  >
                    <span aria-hidden="true" className="tabular-nums opacity-50">
                      0{index + 1}
                    </span>
                    {copy.sections[id].title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-14 sm:space-y-6">
            {LEGAL_SECTION_IDS.map((id, index) => (
              <section
                key={id}
                id={id}
                className="scroll-mt-6 sm:border sm:border-line sm:bg-black sm:p-8"
              >
                <h2 className="mb-6 flex items-baseline gap-3">
                  <span aria-hidden="true" className="text-xs tabular-nums opacity-50">
                    0{index + 1}
                  </span>
                  <span className="font-display text-[1.05rem] font-bold leading-snug sm:text-lg">
                    {copy.sections[id].title}
                  </span>
                </h2>
                <div className="space-y-4">
                  {copy.sections[id].blocks.map((block) => (
                    <Block key={block.heading ?? block.paragraphs?.[0]} block={block} />
                  ))}
                </div>

                {id === "cookies" && (
                  <>
                    <div className="mt-6 overflow-x-auto">
                      <table className="w-full min-w-[32rem] border-collapse text-start text-xs">
                        <caption className="mb-3 text-start text-sm font-semibold">
                          {copy.cookieTable.caption}
                        </caption>
                        <thead>
                          <tr className="border-b border-line">
                            {(["name", "provider", "purpose", "duration"] as const).map((key) => (
                              <th
                                key={key}
                                scope="col"
                                className="py-2 pe-3 text-start font-semibold"
                              >
                                {copy.cookieTable.headers[key]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {copy.cookieTable.rows.map((row) => (
                            <tr key={row.name} className="border-b border-white/20">
                              <td dir="ltr" className="py-2 pe-3 font-mono">
                                {row.name}
                              </td>
                              <td className="py-2 pe-3 opacity-85">{row.provider}</td>
                              <td className="py-2 pe-3 opacity-85">{row.purpose}</td>
                              <td className="py-2 pe-3 opacity-85">{row.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {asksConsent && (
                      <a
                        href={`/start?lang=${lang}`}
                        onClick={clearConsent}
                        className="mt-6 flex min-h-[3rem] items-center justify-center border border-line px-4 text-sm transition-colors duration-200 hover:bg-fg hover:text-bg"
                      >
                        {copy.changeChoice}
                      </a>
                    )}
                  </>
                )}
              </section>
            ))}
          </div>

          <p dir="ltr" className="mt-14 text-center text-2xs opacity-50" suppressHydrationWarning>
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </div>
    </main>
  );
}
