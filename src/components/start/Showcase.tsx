import { type OfferId, SHOWCASE, SHOWCASE_LOGOS } from "@/data/brief";

type ShowcaseProps = {
  offer: OfferId;
  emptyLabel: string;
  visitLabel: (name: string) => string;
};

/** Live client websites built in the selected field — each one a framed link. */
export function Showcase({ offer, emptyLabel, visitLabel }: ShowcaseProps) {
  const items = SHOWCASE[offer];

  if (items.length === 0) {
    return <p className="animate-fadeIn text-sm leading-relaxed opacity-80">{emptyLabel}</p>;
  }

  return (
    <ul key={offer} className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
      {items.map((item, index) => {
        const logo = SHOWCASE_LOGOS[item.title];
        return (
          <li
            key={item.url}
            className="animate-summon"
            style={{ animationDelay: `${index * 45}ms` }}
          >
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={visitLabel(item.title)}
              className="group flex h-full min-h-[5.5rem] flex-col justify-between gap-3 border border-white/35 p-3 transition-[background-color,color,border-color] duration-200 hover:border-line hover:bg-fg hover:text-bg sm:min-h-[6.5rem] sm:p-4"
            >
              {logo ? (
                <img
                  src={logo}
                  alt=""
                  loading="lazy"
                  className="h-7 w-auto max-w-full object-contain object-left brightness-0 invert transition-[filter] duration-200 group-hover:invert-0 rtl:object-right"
                />
              ) : (
                <span
                  dir="ltr"
                  className="font-display text-[clamp(0.85rem,2.2vw,1.15rem)] font-bold leading-tight tracking-[-0.02em] rtl:text-right"
                >
                  <span className="glitch" data-text={item.title}>
                    {item.title}
                  </span>
                </span>
              )}
              <span
                dir="ltr"
                className="flex items-center justify-between gap-2 text-2xs opacity-60 group-hover:opacity-80 sm:text-xs"
              >
                <span className="truncate">{item.domain}</span>
                <span aria-hidden="true">↗</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
