"use client";

import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame, type CanvasProps } from "@react-three/fiber";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Environment,
  Lightformer,
  PerformanceMonitor,
  Preload,
} from "@react-three/drei";
import { useInView } from "react-intersection-observer";
import { useQuality } from "@/lib/quality";
import { CanvasLoader, SceneSkeleton } from "./Loader";

/**
 * The single wrapper every Three.js scene on this site goes through.
 *
 * Responsibilities, in the order they matter for performance:
 *
 *  1. **Lazy mount.** The <Canvas> is not created until the container has been
 *     within 250px of the viewport at least once. A page with six product
 *     cards therefore boots one WebGL context, not six.
 *  2. **Render only when visible.** Once mounted the canvas stays mounted (so
 *     re-scrolling is instant) but `frameloop` flips to "never" the moment it
 *     leaves the viewport or the tab is backgrounded. An off-screen scene
 *     costs nothing.
 *  3. **Automatic quality.** dpr, geometry detail and optional effects come from
 *     the global quality tier (lib/quality.tsx). Each canvas also runs a
 *     <PerformanceMonitor> that watches its real frame rate and reports back,
 *     so the tier corrects itself while the visitor browses — nobody ever has
 *     to touch a setting.
 *  4. **Graceful degradation.** No WebGL, 3D that proved too slow even at the
 *     lowest tier, or a runtime context failure all land on the `poster` prop —
 *     a static, styled stand-in rather than a blank hole in the layout.
 *
 * Note: this file is imported through `next/dynamic({ ssr: false })` at every
 * call site (see components/three/dynamic.ts), so nothing here ever runs during
 * server rendering.
 */

export interface SceneProps {
  children: ReactNode;
  /** Rendered instead of the canvas when 3D is unavailable or switched off. */
  poster?: ReactNode;
  className?: string;
  /** Camera position; falls back to a sensible three-quarter view. */
  camera?: CanvasProps["camera"];
  /**
   * Touch behaviour. "pan-y" (default) leaves vertical page scrolling to the
   * browser — correct for canvases embedded in a scrolling page. "none" hands
   * every gesture to OrbitControls and is only appropriate for a dedicated
   * viewer the user has deliberately engaged with.
   */
  touchAction?: "pan-y" | "none";
  /** Skip the built-in lighting rig when a scene brings its own. */
  lights?: boolean;
  /** Label shown in the loading state. */
  loadingLabel?: string;
  /** Keep rendering while off-screen (almost never what you want). */
  alwaysRender?: boolean;
  /** Extra props forwarded to <Canvas>, e.g. shadows. */
  canvasProps?: Partial<CanvasProps>;
  /** Transparent by default so the page background shows through. */
  transparent?: boolean;
  /**
   * Reports whether the live scene is currently on screen: true once its
   * content has loaded and drawn a few frames, false again if the canvas is
   * torn down (3D turned itself off, or the GPU context was lost).
   *
   * The product page uses this to hold the product image over the viewer
   * until the real model is ready, then cross-fade to it. The image has to be
   * rendered by the page itself rather than passed in here: this component
   * only exists on the client, so anything inside it is missing from the
   * server HTML.
   */
  onDrawnChange?: (drawn: boolean) => void;
  /** Show the loading bar while the scene starts. Off when something else covers it. */
  showLoader?: boolean;
  /**
   * Render at the device's full pixel density with antialiasing, whatever the
   * quality tier. Only for scenes that are cheap per pixel (the hero is a few
   * unlit planes): on a 2x phone screen a 1x render shows every edge as a
   * staircase. The frame-rate monitor still turns 3D off if it can't keep up.
   */
  crisp?: boolean;
}

export default function Scene({
  children,
  poster,
  className = "",
  camera,
  touchAction = "pan-y",
  lights = true,
  loadingLabel,
  alwaysRender = false,
  canvasProps,
  transparent = true,
  onDrawnChange,
  showLoader = true,
  crisp = false,
}: SceneProps) {
  const { enabled, ready, dpr, allowHeavyEffects, tier, report } = useQuality();

  const [hasMounted, setHasMounted] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [failed, setFailed] = useState(false);
  /** True once the scene's content has loaded and drawn a couple of frames. */
  const [drawn, setDrawn] = useState(false);

  // rootMargin gives the canvas a head start so it has finished its first
  // frame by the time it is actually on screen. Once mounted it stays mounted —
  // re-entering the viewport should be instant, not a fresh WebGL context.
  const { ref, inView } = useInView({
    rootMargin: "250px 0px",
    threshold: 0,
    onChange: (visible) => {
      if (visible) setHasMounted(true);
    },
  });

  useEffect(() => {
    const sync = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  const showCanvas = ready && enabled && hasMounted && !failed;
  const active = alwaysRender || (inView && tabVisible);

  const live = showCanvas && drawn;
  useEffect(() => {
    onDrawnChange?.(live);
  }, [live, onDrawnChange]);

  // The root needs a positioning context for the poster/loader overlays, but
  // most call sites position the scene themselves with `absolute inset-0`.
  // Tailwind emits `relative` after `absolute`, so a blanket `relative` here
  // would silently win and collapse the canvas — only add it when the caller
  // hasn't already set a position.
  const positioned = /(^|\s)(absolute|fixed|sticky|relative)(\s|$)/.test(className);

  return (
    <div
      ref={ref}
      className={`${positioned ? "" : "relative"} ${className}`}
      // touch-action has to sit on the container as well as the canvas,
      // otherwise iOS still claims the gesture before Three.js sees it.
      style={{ touchAction }}
    >
      {showCanvas ? (
        <SceneErrorBoundary onError={() => setFailed(true)}>
          <Canvas
            dpr={crisp ? [1, 2] : dpr}
            frameloop={active ? "always" : "never"}
            camera={camera ?? { position: [3.4, 2.2, 4.2], fov: 42, near: 0.1, far: 100 }}
            gl={{
              antialias: crisp || tier === "high",
              alpha: transparent,
              powerPreference: "high-performance",
              // Cheaper on mobile GPUs and we don't read pixels back anywhere.
              preserveDrawingBuffer: false,
            }}
            style={{ touchAction }}
            // Stops a lost context from taking the whole page down with it.
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setFailed(true);
              });
            }}
            {...canvasProps}
          >
            {/*
              Measures this canvas's real frame rate and nudges the global tier.
              `flipflops` caps how often it may change its mind before giving up
              and firing `onFallback` — at the bottom tier that turns 3D off.
              Only runs while the canvas is rendering, so an off-screen scene
              (frameloop "never") can't be mistaken for a slow one.
            */}
            {active && (
              <PerformanceMonitor
                flipflops={3}
                onIncline={() => report("incline")}
                onDecline={() => report("decline")}
                onFallback={() => report("fallback")}
              />
            )}
            <Suspense fallback={showLoader ? <CanvasLoader label={loadingLabel} /> : null}>
              {lights && <StudioRig heavy={allowHeavyEffects} />}
              {children}
              <Preload all />
              {/* Inside the Suspense boundary, so it only mounts once every
                  model above has finished loading. */}
              <DrawnSignal onDrawn={() => setDrawn(true)} />
            </Suspense>
            {/* Drops resolution during camera movement, restores it when idle. */}
            <AdaptiveDpr pixelated />
            <AdaptiveEvents />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        <div className="absolute inset-0">
          {ready && (!enabled || failed)
            ? // `poster={null}` means "draw nothing" — the caller covers it.
              poster === undefined
              ? <PosterFallback />
              : poster
            : showLoader && <SceneSkeleton label={loadingLabel} />}
        </div>
      )}
    </div>
  );
}

/**
 * Fires once the scene has rendered a few frames. Waiting more than one frame
 * lets materials compile and the first layout settle, so the hand-off from
 * placeholder to canvas has no flash.
 */
function DrawnSignal({ onDrawn }: { onDrawn: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onDrawn();
  });
  return null;
}

/**
 * Shared lighting. Deliberately light on lights: one key, one rim in the brand
 * orange, one cool fill. The environment map is built from <Lightformer>
 * planes rather than an HDR file, so there is no external asset to fetch and
 * nothing to license.
 */
function StudioRig({ heavy }: { heavy: boolean }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={1.6} color="#f2f6ff" />
      <pointLight position={[-4, 1, -3]} intensity={22} color="#5f9cff" distance={14} decay={2} />
      <pointLight position={[3, -2, 4]} intensity={10} color="#9dc3ff" distance={12} decay={2} />

      {heavy && (
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 4, -2]} scale={[8, 4, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.4} position={[-4, 1, 2]} scale={[4, 6, 1]} color="#9dc3ff" />
          <Lightformer form="circle" intensity={1.1} position={[4, 0, 3]} scale={4} color="#9dc3ff" />
        </Environment>
      )}
    </>
  );
}

/** The default static stand-in: brand-consistent, no images required. */
function PosterFallback() {
  return (
    <div className="bedgrid absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] bg-graphite">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(95,156,255,0.16),transparent_65%)]" />
      <div className="relative h-16 w-16 rotate-12 rounded-md border border-accent/40 bg-linear-to-br from-steel to-charcoal shadow-[0_0_40px_-8px_rgba(95,156,255,0.6)]" />
    </div>
  );
}

/**
 * Catches anything the WebGL renderer throws (driver quirks, out-of-memory on
 * very old phones) and hands control back to the poster path.
 */
class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[Cubie] 3D scene failed, falling back to poster:", error, info);
    }
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}
