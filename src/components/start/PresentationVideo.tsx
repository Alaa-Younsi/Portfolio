import { OFFER_VIDEOS, type OfferId } from "@/data/brief";

type PresentationVideoProps = {
  offer: OfferId;
  offerLabel: string;
  soonLabel: string;
};

/** Corner ticks of a camera viewfinder. */
const CORNERS = [
  "left-3 top-3 border-l border-t",
  "right-3 top-3 border-r border-t",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
] as const;

/**
 * The 16:9 presentation for the selected offer. Until a video exists for an
 * offer (see `OFFER_VIDEOS`), a viewfinder placeholder holds its place at the
 * exact same size, so nothing shifts when the real file lands.
 */
export function PresentationVideo({ offer, offerLabel, soonLabel }: PresentationVideoProps) {
  const video = OFFER_VIDEOS[offer];

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-line bg-black">
      {video.src ? (
        <video
          key={video.src}
          src={video.src}
          poster={video.poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          className="h-full w-full bg-black object-contain"
        >
          <track kind="captions" />
        </video>
      ) : (
        <div
          key={offer}
          className="absolute inset-0 flex animate-fadeIn flex-col items-center justify-center gap-3 px-6 text-center"
        >
          {CORNERS.map((corner) => (
            <span
              key={corner}
              aria-hidden="true"
              className={`absolute h-4 w-4 border-line ${corner}`}
            />
          ))}
          <span
            aria-hidden="true"
            className="absolute left-6 top-5 flex items-center gap-2 text-2xs uppercase tracking-widest opacity-70 sm:text-xs"
          >
            <span className="inline-block h-1.5 w-1.5 animate-blink rounded-full bg-glitch-b" />
            REC
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-5 right-6 text-2xs tracking-widest opacity-50 sm:text-xs"
          >
            16:9
          </span>

          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-8 w-8 sm:h-11 sm:w-11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <path d="M8 5.5v13l10.5-6.5z" />
          </svg>
          <p className="font-display text-[clamp(0.95rem,2.6vw,1.6rem)] font-bold">
            <span className="glitch" data-text={offerLabel}>
              {offerLabel}
            </span>
          </p>
          <p className="text-xs opacity-70 sm:text-sm">{soonLabel}</p>
        </div>
      )}
    </div>
  );
}
