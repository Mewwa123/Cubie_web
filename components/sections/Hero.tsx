"use client";

import { Fragment, useCallback, useEffect, useState, type CSSProperties } from "react";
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

const FACTS = ["3D printed to order", "Hand-painted finishes", "Quick replies on WhatsApp"];

/** Inline delay for a CSS entrance animation. */
const after = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

const RISE = "motion-safe:animate-[rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both]";
const FADE_UP = "motion-safe:animate-[fade-up_0.6s_cubic-bezier(0.16,1,0.3,1)_both]";

export function Hero() {
  const { enabled, ready, reducedMotion } = useQuality();

  // Start fetching the texture from the HTML <head>, not after the 3D chunk.
  // crossOrigin must match three.js's TextureLoader ("anonymous"), or the browser
  // treats the preload as a different request and downloads the file twice.
  preload(LOGO_TEXTURE, { as: "image", crossOrigin: "anonymous", fetchPriority: "low" });

  const [live, setLive] = useState(false);
  const onDrawnChange = useCallback((drawn: boolean) => setLive(drawn), []);
  // Where 3D can't run, the scene shows a static poster instead — let it show.
  const showScene = live || (ready && !enabled);

  // Text and intro start *together*: the text's CSS entrance is held, frozen
  // on its first frame, until the intro has drawn — then both are released on
  // the same frame. No intro coming (no WebGL / reduced motion) → go at once.
  // On a slow connection, don't hold the text hostage: go after 1.5s anyway.
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), 1500);
    return () => clearTimeout(id);
  }, []);
  const go = live || timedOut || (ready && (!enabled || reducedMotion));
  // Paused CSS animations don't advance — delays included — so each element
  // starts its own staggered entrance from the moment this class comes off.
  const hold = go ? "" : "[animation-play-state:paused]";

  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
      {/* Without JavaScript nothing would release the held text — so don't hold it. */}
      <noscript>
        <style>{".hero-text *{animation-play-state:running!important}"}</style>
      </noscript>
      {/* ---- Backdrop: in the server HTML, so it paints with the text ---- */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-30 transition-opacity duration-1000 ease-out ${
          showScene ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="hero-dust absolute inset-0" />
        <div className="hero-dust hero-dust--far absolute inset-0" />
        {/* A soft pool of brand blue where the logo will form */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_35%_at_50%_24%,rgba(95,156,255,0.16),transparent_70%)] lg:bg-[radial-gradient(ellipse_32%_42%_at_71%_48%,rgba(95,156,255,0.16),transparent_70%)]" />
      </div>

      {/* ---- The intro, cross-fading in once it has really drawn ---- */}
      <div
        className={`absolute inset-0 -z-20 transition-opacity duration-1000 ease-out ${
          showScene ? "opacity-100" : "opacity-0"
        }`}
      >
        <HeroScene className="absolute inset-0" onDrawnChange={onDrawnChange} />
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
        className="pointer-events-none absolute inset-0 -z-10 lg:hidden"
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
      <Container className="pointer-events-none flex flex-1 flex-col justify-end pt-[44svh] pb-14 lg:justify-center lg:pt-16 lg:pb-16">
        <div className="hero-text max-w-xl">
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
            className={`mt-6 max-w-md text-lg leading-relaxed text-bone-dim text-pretty ${FADE_UP} ${hold}`}
            style={after(0.35)}
          >
            3D printed figures and collectibles — as clean prints, or painted by hand. Pick a
            piece, then message us on WhatsApp to order.
          </p>

          <div
            className={`pointer-events-auto mt-9 flex flex-col flex-wrap gap-3 sm:flex-row ${FADE_UP} ${hold}`}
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
            className={`mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-bone-faint ${FADE_UP} ${hold}`}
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
