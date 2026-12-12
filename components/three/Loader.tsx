"use client";

import { Html, useProgress } from "@react-three/drei";

/**
 * Branded suspense fallbacks.
 *
 * Two flavours:
 *  - `CanvasLoader` lives *inside* a <Canvas> (via drei's <Html>) and reports
 *    real asset-loading progress from useProgress.
 *  - `SceneSkeleton` lives *outside* the canvas and covers the gap before the
 *    canvas itself is mounted (lazy-mount + code-split chunk fetch).
 *
 * Both use the same motif: a nozzle laying down a bright line of filament.
 */

export function CanvasLoader({ label = "Slicing" }: { label?: string }) {
  const { progress } = useProgress();

  return (
    <Html center>
      <div className="flex w-40 flex-col items-center gap-3 select-none">
        <NozzleBar />
        <p className="text-xs text-bone-dim">
          {label} {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

export function SceneSkeleton({ label = "Warming nozzle" }: { label?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
      <NozzleBar />
      <p className="text-xs text-bone-faint">{label}</p>
    </div>
  );
}

/** The shared visual: a thin extrusion line with a hot pass travelling along it. */
function NozzleBar() {
  return (
    <div className="relative h-[3px] w-32 overflow-hidden rounded-full bg-steel">
      <div className="animate-extrude absolute inset-y-0 w-1/2 rounded-full bg-linear-to-r from-transparent via-accent to-transparent" />
    </div>
  );
}
