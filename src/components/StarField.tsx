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

  // `lite` is read once: rebuilding the sky mid-visit would reset it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const field = createStarField(canvas, "home", { lite });
    fieldRef.current = field;
    return () => {
      field.destroy();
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
