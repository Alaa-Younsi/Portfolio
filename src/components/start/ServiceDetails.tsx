import type { Lang, OfferId } from "@/data/brief";
import { SERVICE_COPY, SERVICE_GROUPS, SERVICE_STACK } from "@/data/services";

type ServiceDetailsProps = { lang: Lang; offer: OfferId; offerLabel: string };

/**
 * What the selected offer includes: a summary, the stack, then features,
 * security, SEO and performance. Everything is visible at once (no tabs or
 * accordions), one column on phones and two from `sm`.
 */
export function ServiceDetails({ lang, offer, offerLabel }: ServiceDetailsProps) {
  const copy = SERVICE_COPY[lang];
  const detail = copy.offers[offer];

  return (
    <div key={offer} className="animate-fadeIn">
      <h2 className="font-display text-[1.05rem] font-bold leading-snug sm:text-lg">
        {copy.heading(offerLabel)}
      </h2>
      <p className="mt-3 text-[0.95rem] leading-relaxed opacity-85">{detail.summary}</p>

      <h3 className="mt-8 text-xs uppercase tracking-[0.14em] opacity-60 rtl:tracking-normal">
        {copy.labels.stack}
      </h3>
      <ul dir="ltr" className="mt-3 flex flex-wrap gap-2 rtl:justify-end">
        {SERVICE_STACK[offer].map((tool) => (
          <li key={tool} className="border border-white/35 px-2.5 py-1 text-xs">
            {tool}
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-x-8">
        {SERVICE_GROUPS.map((group) => (
          <section key={group}>
            <h3 className="text-xs uppercase tracking-[0.14em] opacity-60 rtl:tracking-normal">
              {copy.labels[group]}
            </h3>
            <ul className="mt-3 space-y-2">
              {detail[group].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed">
                  <span aria-hidden="true" className="opacity-50">
                    +
                  </span>
                  <span className="opacity-85">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
