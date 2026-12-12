"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Fully automatic 3D quality.
 *
 * There is no setting for the visitor to touch. Quality is decided in two
 * stages:
 *
 *  1. **A starting guess** from the hints browsers expose — WebGL support,
 *     core count, memory, pointer type, screen width, Save-Data.
 *  2. **Live correction** from the scenes themselves. Every canvas runs drei's
 *     <PerformanceMonitor> (see components/three/Scene.tsx), which watches the
 *     real frame rate and reports back here:
 *        decline  → frames are dropping, step down a tier
 *        incline  → there's headroom, step up a tier (within the ceiling)
 *        fallback → it kept failing even at `low`, switch 3D off and show
 *                   the static posters instead
 *
 * So a fast laptop climbs to `high` on its own, a phone that heats up and
 * throttles steps itself down, and a device that genuinely can't cope ends up
 * on posters — without anyone having to find a toggle.
 *
 * Tiers:
 *   off    — no WebGL, or 3D proved too slow. Scenes render a static poster.
 *   low    — simplest geometry, dpr 1, no shadows.
 *   medium — most laptops and tablets.
 *   high   — capable desktops. Everything on.
 */

export type QualityTier = "off" | "low" | "medium" | "high";
export type PerformanceSignal = "decline" | "incline" | "fallback";

interface QualityValue {
  /** Current tier. `null` until the first client-side measurement lands. */
  tier: QualityTier | null;
  /** Convenience: should a canvas mount at all? */
  enabled: boolean;
  /** True once we've measured — components wait for this to avoid SSR mismatch. */
  ready: boolean;
  reducedMotion: boolean;
  /** Device pixel ratio clamp to hand to <Canvas dpr={...}>. */
  dpr: [number, number];
  /** Geometry subdivision multiplier: 0.5 on low, 1 on high. */
  detail: number;
  /** Whether expensive extras (contact shadows, env lighting) are ok. */
  allowHeavyEffects: boolean;
  /** Called by the scenes' performance monitors. */
  report: (signal: PerformanceSignal) => void;
}

const QualityContext = createContext<QualityValue | null>(null);

const ORDER: Array<Exclude<QualityTier, "off">> = ["low", "medium", "high"];

/**
 * Several canvases can be on screen at once and they all report. Without a
 * cooldown, one janky moment would make four of them knock the tier down four
 * times in a row.
 */
const COOLDOWN_MS = 3000;

/** Cheap one-time check for a usable WebGL context. */
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

interface DeviceProfile {
  webgl: boolean;
  /** Where to start. */
  start: Exclude<QualityTier, "off">;
  /** The highest tier this device is ever allowed to climb to. */
  ceiling: Exclude<QualityTier, "off">;
}

function profileDevice(): DeviceProfile {
  const webgl = hasWebGL();

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const phone = window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 768;
  const saveData = nav.connection?.saveData ?? false;

  // Save-Data is an explicit request from the visitor's own settings.
  if (saveData) return { webgl, start: "low", ceiling: "low" };

  // Phones can climb to medium if they're quick, but never to high: battery
  // and heat matter more than shadows on a 6-inch screen.
  if (phone) return { webgl, start: "low", ceiling: "medium" };

  if (cores <= 4 || memory <= 4) return { webgl, start: "low", ceiling: "high" };
  if (cores <= 8 || memory <= 8) return { webgl, start: "medium", ceiling: "high" };
  return { webgl, start: "high", ceiling: "high" };
}

export function QualityProvider({
  children,
  force,
}: {
  children: ReactNode;
  /**
   * Pin the tier and ignore performance reports. Only the dev thumbnail studio
   * uses this, so every product image is rendered at identical quality no
   * matter which machine generates it. Nested providers override outer ones.
   */
  force?: Exclude<QualityTier, "off">;
}) {
  const [profile, setProfile] = useState<DeviceProfile | null>(null);
  /** Live tier, moved by performance reports. `off` once 3D has given up. */
  const [current, setCurrent] = useState<QualityTier | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lastChange = useRef(0);

  // Measure after the first paint rather than during hydration — creating a
  // throwaway WebGL context is not something to do on the critical path.
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motionQuery.matches);

    const frame = requestAnimationFrame(() => {
      const p = profileDevice();
      setProfile(p);
      setCurrent(p.webgl ? p.start : "off");
      syncMotion();
    });
    motionQuery.addEventListener("change", syncMotion);

    // A rotated tablet or a window dragged between monitors can change the
    // ceiling. The live tier is kept and simply clamped to the new ceiling.
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setProfile(profileDevice()), 300);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      motionQuery.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", onResize);
      clearTimeout(timer);
    };
  }, []);

  const report = useCallback(
    (signal: PerformanceSignal) => {
      const now = performance.now();
      if (now - lastChange.current < COOLDOWN_MS) return;

      setCurrent((tier) => {
        if (!tier || tier === "off" || !profile) return tier;

        const index = ORDER.indexOf(tier);
        const ceilingIndex = ORDER.indexOf(profile.ceiling);
        let next: QualityTier = tier;

        if (signal === "incline") next = ORDER[Math.min(index + 1, ceilingIndex)];
        if (signal === "decline") next = ORDER[Math.max(index - 1, 0)];
        // Still struggling after repeated adjustments: at the bottom tier that
        // means 3D just isn't viable here, anywhere above it means drop a tier.
        if (signal === "fallback") next = index === 0 ? "off" : ORDER[index - 1];

        if (next !== tier) lastChange.current = now;
        return next;
      });
    },
    [profile],
  );

  const value = useMemo<QualityValue>(() => {
    if (force) {
      return {
        tier: force,
        enabled: true,
        ready: true,
        reducedMotion: false,
        dpr: [1, 1],
        detail: force === "high" ? 1 : force === "medium" ? 0.75 : 0.5,
        allowHeavyEffects: force === "high",
        report: () => {},
      };
    }

    const ready = current !== null && profile !== null;

    let tier: QualityTier | null = current;
    if (tier && tier !== "off" && profile) {
      // Clamp to the device's ceiling, and keep reduced-motion visitors off
      // the heaviest tier.
      const cap = ORDER.indexOf(profile.ceiling);
      let index = Math.min(ORDER.indexOf(tier), cap);
      if (reducedMotion) index = Math.min(index, ORDER.indexOf("medium"));
      tier = ORDER[index];
    }

    const enabled = tier !== null && tier !== "off";

    return {
      tier,
      enabled,
      ready,
      reducedMotion,
      dpr: tier === "high" ? [1, 2] : tier === "medium" ? [1, 1.5] : [1, 1],
      detail: tier === "high" ? 1 : tier === "medium" ? 0.75 : 0.5,
      allowHeavyEffects: tier === "high",
      report,
    };
  }, [current, profile, reducedMotion, report, force]);

  // Mirror the live tier onto <html data-quality="…">: handy for checking what
  // a real phone settled on (inspect the page) and for automated tests. The
  // forced studio provider is nested, so it doesn't overwrite the real value.
  useEffect(() => {
    if (force || !value.tier) return;
    document.documentElement.dataset.quality = value.tier;
  }, [force, value.tier]);

  return <QualityContext.Provider value={value}>{children}</QualityContext.Provider>;
}

export function useQuality(): QualityValue {
  const ctx = useContext(QualityContext);
  if (!ctx) {
    throw new Error("useQuality must be used inside <QualityProvider>");
  }
  return ctx;
}

/** Small helper used for layout decisions that aren't worth a context read. */
export function useMediaQuery(query: string): boolean {
  // Starts false on both server and client so hydration matches, then settles
  // on the real answer after the first frame.
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const sync = () => setMatches(mql.matches);
    const frame = requestAnimationFrame(sync);
    mql.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      mql.removeEventListener("change", sync);
    };
  }, [query]);

  return matches;
}
