import { useEffect, useRef } from "react";
import { OFFER_VIDEOS, type OfferId } from "@/data/brief";

type PresentationVideoProps = {
  offer: OfferId;
  offerLabel: string;
  soonLabel: string;
};

const AV1 = 'video/mp4; codecs="av01.0.08M.08"';
// 1080p only where it shows: wide AND dense screens. Everyone else gets the
// ~1.7 MB 720p file, so the loop starts fast even on a slow connection.
const WIDE = "(min-width: 768px) and (min-resolution: 1.5dppx)";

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
  const ref = useRef<HTMLVideoElement>(null);

  // A silent loop with no controls. It only plays while on screen: off-screen
  // decoding would cost a phone battery and scroll smoothness for nothing.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new offer mounts a new <video> (key), which must be observed again
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true; // React doesn't reflect `muted` to the DOM; autoplay needs it
    const play = async () => {
      try {
        await el.play();
      } catch {
        // Autoplay refused (e.g. iOS Low Power Mode): the poster stays.
      }
    };
    if (typeof IntersectionObserver === "undefined") {
      void play();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void play();
        else el.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [offer]);

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-line bg-black">
      {video ? (
        <video
          ref={ref}
          key={offer}
          poster={video.poster}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="metadata"
          tabIndex={-1}
          // `muted` is a DOM property React never writes into prebuilt HTML;
          // the effect above sets it before playing.
          suppressHydrationWarning
          aria-label={offerLabel}
          className="pointer-events-none h-full w-full select-none bg-black object-contain"
        >
          {/* Browsers take the first source they can play that matches:
              AV1 where supported, else H.264; 1080p on wide high-density
              screens, 720p elsewhere. The titles are burnt in, no audio. */}
          <source src={video.hdAv1} type={AV1} media={WIDE} />
          <source src={video.hd} type="video/mp4" media={WIDE} />
          <source src={video.sdAv1} type={AV1} />
          <source src={video.sd} type="video/mp4" />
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
