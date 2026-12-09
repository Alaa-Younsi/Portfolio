import type { LegalCopy } from "@/data/legal";

type CookieBannerProps = {
  copy: LegalCopy["banner"];
  moreHref: string;
  onAccept: () => void;
  onDecline: () => void;
};

/**
 * Asks before Meta's advertising cookies are set. Accept and Decline are the
 * same size and weight: refusing must be as easy as agreeing.
 */
export function CookieBanner({ copy, moreHref, onAccept, onDecline }: CookieBannerProps) {
  return (
    <section
      aria-label={copy.label}
      className="fixed inset-x-frame-x bottom-frame-y z-30 animate-fadeIn border-t border-line bg-black/95 px-5 py-4 sm:inset-x-auto sm:end-[calc(var(--frame-x)+1rem)] sm:bottom-[calc(var(--frame-y)+1rem)] sm:max-w-md sm:border sm:p-5"
    >
      <p className="text-sm leading-relaxed opacity-90">
        {copy.text}{" "}
        <a href={moreHref} className="underline underline-offset-4 hover:opacity-70">
          {copy.more}
        </a>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onDecline}
          className="min-h-[2.75rem] border border-line px-4 text-sm transition-colors duration-200 hover:bg-fg hover:text-bg"
        >
          {copy.decline}
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="min-h-[2.75rem] border border-line px-4 text-sm transition-colors duration-200 hover:bg-fg hover:text-bg"
        >
          {copy.accept}
        </button>
      </div>
    </section>
  );
}
