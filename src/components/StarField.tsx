import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import type { Scene } from "@/lib/cosmos";
import { createStarField, type StarFieldHandle } from "@/lib/starfield";

type StarFieldProps = {
  /** During the collapse the field escapes the frame and fills the viewport. */
  fullScreen: boolean;
  /** Which set of planets and ships is in the sky. */
  scene: Scene;
  /** Lighter rendering for content-heavy pages; fixed for the component's lifetime. */
  lite?: boolean;
};

export function StarField({ fullScreen, scene, lite = false }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<StarFieldHandle | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Latest props, for a sky created after they were first set.
  const latest = useRef({ fullScreen, scene, reducedMotion });
  latest.current = { fullScreen, scene, reducedMotion };

  // `lite` is read once: rebuilding the sky mid-visit would reset it.
  // In lite mode (the /start landing page) the sky waits for the page's first
  // paint: building its planets costs a phone ~250 ms the text shouldn't wait for.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let field: StarFieldHandle | null = null;
    const create = () => {
      field = createStarField(canvas, "home", { lite });
      const { fullScreen: full, scene: sky, reducedMotion: still } = latest.current;
      field.setFullScreen(full);
      field.setScene(sky);
      field.setReducedMotion(still);
      fieldRef.current = field;
    };

    let idle: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (!lite) create();
    else if ("requestIdleCallback" in window) idle = requestIdleCallback(create, { timeout: 600 });
    else timer = setTimeout(create, 200);

    return () => {
      if (idle !== null) cancelIdleCallback(idle);
      if (timer !== null) clearTimeout(timer);
      field?.destroy();
      fieldRef.current = null;
    };
  }, []);

  useEffect(() => {
    fieldRef.current?.setFullScreen(fullScreen);
  }, [fullScreen]);

  useEffect(() => {
    fieldRef.current?.setScene(scene);
  }, [scene]);

  useEffect(() => {
    fieldRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const clip = fullScreen ? "none" : "inset(var(--frame-y) var(--frame-x))";

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full bg-black"
      style={{
        zIndex: fullScreen ? 5 : 0,
        // A CSS clip is what actually enforces the frame edge on mobile
        // compositors, where the canvas is promoted to its own GPU layer.
        clipPath: clip,
        WebkitClipPath: clip,
      }}
    />
  );
}
