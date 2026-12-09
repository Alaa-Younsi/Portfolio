import { type OfferId, SHOWCASE } from "@/data/brief";

type ShowcaseProps = {
  offer: OfferId;
  emptyLabel: string;
  visitLabel: (name: string) => string;
};

/**
 * Live client websites built in the selected field, all visible at once:
 * two columns on phones, three from `sm`. Each card is a link with the
 * client's own brand icon, kept in its colours.
 */
export function Showcase({ offer, emptyLabel, visitLabel }: ShowcaseProps) {
  const items = SHOWCASE[offer];

  if (items.length === 0) {
    return <p className="animate-fadeIn text-sm leading-relaxed opacity-80">{emptyLabel}</p>;
  }

  return (
    <ul key={offer} className="grid animate-fadeIn grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
      {items.map((item) => (
        <li key={item.url} className="min-w-0">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={visitLabel(item.title)}
            className="group flex h-full flex-col gap-3 border border-white/35 bg-black p-3 transition-[background-color,color,border-color] duration-200 hover:border-line hover:bg-fg hover:text-bg sm:p-4"
          >
            <img
              src={item.logo}
              alt=""
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
              className="h-11 w-11 shrink-0 rounded-md bg-white object-cover ring-1 ring-white/20"
            />
            <span
              dir="ltr"
              className="font-display text-[0.9rem] font-bold leading-tight tracking-[-0.02em] rtl:text-right sm:text-base"
            >
              {item.title}
            </span>
            <span
              dir="ltr"
              className="mt-auto flex items-center justify-between gap-2 text-2xs opacity-60 group-hover:opacity-80"
            >
              <span className="truncate">{item.domain}</span>
              <span aria-hidden="true">↗</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
