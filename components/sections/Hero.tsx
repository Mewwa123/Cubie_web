"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { preload } from "react-dom";
import { Container } from "@/components/layout/Container";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { HeroScene } from "@/components/three/dynamic";
import { enquiryLinks } from "@/lib/shop";
import { useQuality } from "@/lib/quality";
import { LOGO_TEXTURE } from "@/lib/brand";

/**
 * Landing hero. The logo intro plays full-bleed behind everything, and the
 * text and the intro open together as one moment rather than one after the
 * other.
 *
 * The text's entrance is pure CSS (the `rise` / `fade-up` keyframes in
 * globals.css), already in the server HTML but held on its first frame. It is
 * released on the same frame the 3D intro starts showing — or after 1.5s at
 * most, so a slow connection never keeps the headline and buttons hidden.
 * Under prefers-reduced-motion, or without 3D, it shows straight away.
 *
 * The background is made to feel present from the same first paint:
 *  1. The server HTML carries a quiet CSS backdrop — a brand-blue glow where
 *     the logo will land and a field of faint drifting specks.
 *  2. When the 3D intro has actually drawn its first frames, it cross-fades in
 *     over the backdrop. The intro opens with specks swirling in, so the
 *     drifting backdrop hands straight over to the vortex instead of the
 *     canvas popping in late.
 *  3. The logo texture is preloaded from the HTML, so it downloads in parallel
 *     with the page rather than after the 3D code has loaded.
 */

const HEADLINE: Array<{ word: string; brand?: boolean }> = [
  { word: "Things" },
  { word: "you" },
  { word: "can" },
  { word: "hold," },
  { word: "one", brand: true },
  { word: "layer", brand: true },
  { word: "at" },
  { word: "a" },
  { word: "time." },
];

const FACTS = ["Figures & collectibles", "Custom parts & projects", "Hand-painting"];

/**
 * Is the screen tablet-width or wider? null on the server and during
 * hydration (unknown), then the real answer. Phones (< 768px) get no 3D logo:
 * stacked above the text on a small screen it collides with the headline, so
 * they get an animated CSS background instead, and skip loading the 3D code.
 */
const WIDE_QUERY = "(min-width: 768px)";
function subscribeWide(onChange: () => void) {
  const mql = window.matchMedia(WIDE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
function useWideScreen(): boolean | null {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => null,
  );
}

/**
 * Has the page loader (components/layout/PageLoader) finished? Its script
 * marks <html> with "loader-out" / "loader-done". false on the server.
 */
function subscribeLoader(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
function loaderFinished() {
  const cl = document.documentElement.classList;
  return !document.getElementById("cubie-loader") || cl.contains("loader-out") || cl.contains("loader-done");
}
function useLoaderFinished(): boolean {
  return useSyncExternalStore(subscribeLoader, loaderFinished, () => false);
}

/** Inline delay for a CSS entrance animation. */
const after = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

const RISE = "motion-safe:animate-[rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both]";
const FADE_UP = "motion-safe:animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]";

export function Hero() {
  const { enabled, ready, reducedMotion } = useQuality();
  const wide = useWideScreen();

  // Start fetching the texture from the HTML <head>, not after the 3D chunk.
  // crossOrigin must match three.js's TextureLoader ("anonymous"), or the browser
  // treats the preload as a different request and downloads the file twice.
  preload(LOGO_TEXTURE, { as: "image", crossOrigin: "anonymous", fetchPriority: "low" });

  const [live, setLive] = useState(false);
  const onDrawnChange = useCallback((drawn: boolean) => setLive(drawn), []);
  // Where 3D can't run, the scene shows a static poster instead — let it show.
  // Phones never show it: they keep the CSS backdrop.
  const showScene = wide === true && (live || (ready && !enabled));

  // Text and intro start *together*: the text's CSS entrance is held, frozen
  // on its first frame, until the intro has drawn — then both are released on
  // the same frame. No intro coming (no WebGL / reduced motion) → go at once.
  // On a slow connection, don't hold the text hostage: go after 1.5s anyway.
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), 1500);
    return () => clearTimeout(id);
  }, []);
  // The page loader holds on the home page until the hero is ready (see the
  // effect below), so nothing starts underneath it.
  const loaderDone = useLoaderFinished();
  const go = loaderDone && (live || timedOut || wide === false || (ready && (!enabled || reducedMotion)));

  // Tell the page loader the hero is ready: the 3D logo has drawn, or there is
  // no 3D logo to wait for (phones, 3D switched off or unsupported).
  const heroReady = live || wide === false || (ready && !enabled);
  useEffect(() => {
    if (!heroReady) return;
    (window as Window & { __cubieHeroReady?: boolean }).__cubieHeroReady = true;
    window.dispatchEvent(new Event("cubie-hero-ready"));
  }, [heroReady]);
  // Paused CSS animations don't advance — delays included — so each element
  // starts its own staggered entrance from the moment this class comes off.
  const hold = go ? "" : "[animation-play-state:paused]";

  return (
    // Portrait tablets: no full-screen height, so the text sits right under the
    // logo instead of being pushed to the bottom of a tall screen.
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden md:min-h-0 lg:min-h-svh">
      {/* Without JavaScript nothing would release the held text — so don't hold it. */}
      <noscript>
        <style>{".hero-text *{animation-play-state:running!important}"}</style>
      </noscript>
      {/* Asks the page loader to wait for "cubie-hero-ready", not just the page load. */}
      <span data-loader-hold hidden />
      {/* ---- Backdrop: in the server HTML, so it paints with the text ---- */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-30 transition-opacity duration-1000 ease-out ${
          showScene ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="hero-dust absolute inset-0" />
        <div className="hero-dust hero-dust--far absolute inset-0" />
        {/* Phones: slow drifting brand light, in place of the logo */}
        <div className="hero-aurora md:hidden">
          <span className="hero-aurora__glow hero-aurora__glow--1" />
          <span className="hero-aurora__glow hero-aurora__glow--2" />
          <span className="hero-aurora__glow hero-aurora__glow--3" />
        </div>
        {/* Tablets and up: a soft pool of brand blue where the logo will form */}
        <div className="absolute inset-0 max-md:hidden bg-[radial-gradient(ellipse_45%_35%_at_50%_24%,rgba(95,156,255,0.16),transparent_70%)] lg:bg-[radial-gradient(ellipse_32%_42%_at_71%_48%,rgba(95,156,255,0.16),transparent_70%)]" />
      </div>

      {/* ---- The intro, cross-fading in once it has really drawn ---- */}
      <div
        className={`absolute inset-0 -z-20 transition-opacity duration-1000 ease-out ${
          showScene ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Sinks back slowly as you scroll away (CSS scroll timeline). */}
        <div className="hero-sink absolute inset-0">
          {wide && <HeroScene className="absolute inset-0" onDrawnChange={onDrawnChange} />}
        </div>
      </div>

      {/* ---- Readability: keep the text on solid ground ---- */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(5,11,26,0.92) 0%, rgba(5,11,26,0.7) 32%, rgba(5,11,26,0) 58%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 hidden md:block lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,11,26,0) 34%, rgba(5,11,26,0.85) 46%, #050b1a 58%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-b from-transparent to-void"
      />

      {/* ---- Text. pointer-events-none so the logo behind stays hoverable;
              the buttons opt back in. ---- */}
      {/* hero-exit: drifts up and fades as you scroll away (CSS scroll timeline). */}
      <Container className="hero-exit pointer-events-none flex flex-1 flex-col justify-center pt-24 pb-16 md:justify-start md:pt-[40svh] md:pb-12 lg:justify-center lg:pt-16 lg:pb-16">
        {/* Centred under the logo on tablets; beside it, left-aligned, on laptops. */}
        <div className="hero-text max-w-xl md:mx-auto md:text-center lg:mx-0 lg:text-left">
          <h1 className="font-display text-[clamp(2.6rem,7vw,5rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
            {HEADLINE.map(({ word, brand }, i) => (
              // Each word rises out of its own clipping box. The space sits
              // between boxes — inside an inline-block a trailing space is
              // dropped and the words run together.
              <Fragment key={i}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-top">
                  <span
                    className={`inline-block ${RISE} ${hold} ${brand ? "text-gradient-brand" : ""}`}
                    style={after(0.05 + i * 0.05)}
                  >
                    {word}
                  </span>
                </span>
                {i < HEADLINE.length - 1 && " "}
              </Fragment>
            ))}
          </h1>

          <p
            className={`mt-6 max-w-md text-lg md:mx-auto lg:mx-0 leading-relaxed text-bone-dim text-pretty ${FADE_UP} ${hold}`}
            style={after(0.35)}
          >
            3D printed figures, collectibles and custom parts, from vehicle pieces to university
            projects. Pick a piece from the shop, or message us on WhatsApp with what you need.
          </p>

          <div
            className={`pointer-events-auto mt-9 flex flex-col flex-wrap gap-3 sm:flex-row md:justify-center lg:justify-start ${FADE_UP} ${hold}`}
            style={after(0.45)}
          >
            <ButtonLink href="/shop" size="lg">
              Browse the shop
              <ArrowRight />
            </ButtonLink>
            <WhatsAppButton href={enquiryLinks().whatsapp} size="lg" variant="subtle">
              Chat on WhatsApp
            </WhatsAppButton>
          </div>

          <ul
            className={`mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-bone-faint sm:mt-10 md:justify-center lg:justify-start ${FADE_UP} ${hold}`}
            style={after(0.6)}
          >
            {FACTS.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* ---- Interaction hint: desktop only, fades in once the intro is done ---- */}
      {enabled && (
        <p
          className={`pointer-events-none absolute right-[8%] bottom-10 hidden text-right text-xs text-bone-faint opacity-0 motion-safe:animate-[fade-in_0.8s_ease_4.5s_forwards] motion-reduce:opacity-100 lg:block [@media(pointer:coarse)]:hidden ${hold}`}
        >
          Move over the logo to make it ripple · click to replay
        </p>
      )}
    </section>
  );
}
