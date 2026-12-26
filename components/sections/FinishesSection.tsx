"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { Container } from "@/components/layout/Container";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import type { Finish } from "@/lib/products";
import { blurProps } from "@/lib/photo-blur";

/**
 * "What we make" — the same figure shown plain and hand-painted, in one frame.
 *
 * It switches between the two on its own: a diagonal brush-wipe sweeps the
 * painted photo over the plain print (with a light edge riding the wipe) and
 * back again. A thin bar on the active option fills up to show when the next
 * switch is due. Clicking an option switches immediately and the cycle carries
 * on from there. It pauses while the section is off screen, and under
 * prefers-reduced-motion it doesn't cycle and swaps are instant.
 */

const OPTIONS: Array<{ id: Finish; title: string; body: string; image: string; alt: string }> = [
  {
    id: "printed",
    title: "3D printed",
    body: "Clean and detailed, straight from the printer — supports removed and edges tidied by hand.",
    image: "/photos/winged-swordsman-printed.webp",
    alt: "The winged swordsman figure as a plain 3D print",
  },
  {
    id: "hand-painted",
    title: "Hand-painted",
    body: "The same print, primed and painted by hand, detail by detail. Every piece is one of a kind.",
    image: "/photos/winged-swordsman-painted.webp",
    alt: "The same winged swordsman figure, hand-painted",
  },
];

/** How long each version stays up before switching. */
const CYCLE_MS = 4000;
const WIPE = "duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:duration-0";

export function FinishesSection() {
  const [shown, setShown] = useState<Finish>("printed");
  const [reducedMotion, setReducedMotion] = useState(false);
  const { ref, inView } = useInView({ threshold: 0.35 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    const frame = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      mq.removeEventListener("change", sync);
    };
  }, []);

  const cycling = inView && !reducedMotion;

  // One timer per shown state: a click changes `shown`, which restarts it.
  useEffect(() => {
    if (!cycling) return;
    const id = setTimeout(
      () => setShown((s) => (s === "printed" ? "hand-painted" : "printed")),
      CYCLE_MS,
    );
    return () => clearTimeout(id);
  }, [shown, cycling]);

  const painted = shown === "hand-painted";

  return (
    <section id="finishes" className="scroll-mt-20 bg-charcoal py-16 sm:py-20 lg:py-24">
      <Container>
        <div ref={ref} data-reveal className="grid items-center gap-10 md:grid-cols-2 md:gap-10 lg:gap-16">
          {/* ----------------------------- Copy ----------------------------- */}
          <div className="order-2 md:order-1">
            <Eyebrow>Figure finishes</Eyebrow>
            <h2 className="font-display mt-3 text-3xl leading-[1.05] font-semibold tracking-[-0.02em] text-balance sm:text-4xl lg:text-[2.75rem]">
              Printed. Or painted by hand.
            </h2>
            <p className="mt-4 max-w-md text-bone-dim text-pretty">
              Every figure comes either way. Here&apos;s the same one, before and after the brush.
            </p>

            <div className="mt-8 space-y-3" role="radiogroup" aria-label="Show finish">
              {OPTIONS.map((option) => {
                const active = shown === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setShown(option.id)}
                    className={`group flex w-full items-start gap-4 rounded-2xl p-4 text-left transition-colors duration-300 ${
                      active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    {/* Track + a fill that grows until the next switch */}
                    <span
                      aria-hidden
                      className="relative mt-1 h-10 w-1 shrink-0 overflow-hidden rounded-full bg-white/10 transition-colors group-hover:bg-white/20"
                    >
                      {active && (
                        <span
                          // Re-keyed on every switch so the fill restarts.
                          key={`${shown}-${cycling}`}
                          className={`absolute inset-x-0 top-0 rounded-full bg-accent ${
                            cycling ? "animate-[fill-down_linear_forwards]" : "h-full"
                          }`}
                          style={cycling ? { animationDuration: `${CYCLE_MS}ms` } : undefined}
                        />
                      )}
                    </span>
                    <span>
                      <span
                        className={`font-display block text-lg font-medium transition-colors ${
                          active ? "text-bone" : "text-bone-dim"
                        }`}
                      >
                        {option.title}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-bone-faint">
                        {option.body}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <ButtonLink href="/shop" variant="secondary" className="mt-8">
              Browse the shop
              <ArrowRight />
            </ButtonLink>
          </div>

          {/* ---------------------------- Frame ---------------------------- */}
          <div
            // Capped by height on big screens so the photo always fits the viewport.
            className="relative order-1 mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl bg-graphite md:order-2 md:mr-0 lg:w-[min(100%,calc(78svh*0.8))] lg:max-w-none"
          >
            {/* Under: the plain print */}
            <Image
              src={OPTIONS[0].image}
              {...blurProps(OPTIONS[0].image)}
              alt={OPTIONS[0].alt}
              fill
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover"
            />

            {/* Over: the painted version, revealed by a diagonal wipe */}
            <div
              className={`absolute inset-0 transition-[clip-path] ${WIPE}`}
              style={{
                clipPath: painted
                  ? "polygon(0 0, 130% 0, 100% 100%, 0 100%)"
                  : "polygon(0 0, 0 0, -30% 100%, 0 100%)",
              }}
              aria-hidden={!painted}
            >
              <Image
                src={OPTIONS[1].image}
                {...blurProps(OPTIONS[1].image)}
                alt={OPTIONS[1].alt}
                fill
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="object-cover object-[50%_60%]"
              />
            </div>

            {/* The brush edge riding the wipe */}
            <span
              aria-hidden
              className={`pointer-events-none absolute -inset-y-10 w-10 -skew-x-[16deg] bg-linear-to-r from-transparent via-sky/70 to-transparent blur-[2px] transition-[left] ${WIPE}`}
              style={{ left: painted ? "112%" : "-18%" }}
            />

            <span className="absolute top-4 left-4 rounded-full bg-void/65 px-3 py-1 text-xs font-medium text-bone backdrop-blur-sm">
              {painted ? "Hand-painted" : "3D printed"}
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
