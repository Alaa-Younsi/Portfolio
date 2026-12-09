import { LANG_META, LANGS, type Lang } from "@/data/brief";

type LanguageSwitchProps = {
  value: Lang;
  onChange: (lang: Lang) => void;
  legend: string;
};

/** Where the indicator sits for each language — logical, so it mirrors in RTL. */
const INDICATOR: Record<Lang, string> = {
  en: "start-0",
  fr: "start-1/3",
  ar: "start-2/3",
};

/**
 * One framed control: a globe, then the three languages over a white block
 * that slides to the chosen one. Real radio inputs underneath, so arrow keys
 * and screen readers work as they would on any form.
 */
export function LanguageSwitch({ value, onChange, legend }: LanguageSwitchProps) {
  return (
    <fieldset className="shrink-0">
      <legend className="sr-only">{legend}</legend>
      <div className="flex items-center border border-white/50 bg-black p-1 transition-colors duration-200 hover:border-line">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="mx-2 h-4 w-4 shrink-0 opacity-70"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
        </svg>

        <div className="relative grid grid-cols-3">
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 w-1/3 bg-fg transition-[inset-inline-start] duration-300 ease-out ${INDICATOR[value]}`}
          />
          {LANGS.map((lang) => (
            <label key={lang} lang={lang} className="relative block cursor-pointer">
              <input
                type="radio"
                name="lang"
                value={lang}
                checked={value === lang}
                onChange={() => onChange(lang)}
                className="peer sr-only"
              />
              <span className="flex h-9 min-w-[2.9rem] items-center justify-center px-2.5 text-xs font-semibold opacity-60 transition-[color,opacity] duration-300 hover:opacity-100 peer-checked:text-bg peer-checked:opacity-100 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg sm:min-w-[3.25rem] sm:text-sm">
                <span aria-hidden="true">{LANG_META[lang].label}</span>
                <span className="sr-only">{LANG_META[lang].name}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
