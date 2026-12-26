"use client";

import { useRef } from "react";
import { m, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Container } from "@/components/layout/Container";
import { Eyebrow } from "@/components/ui/SectionHeading";

/**
 * One big sentence that lights up word by word as you scroll through it — the
 * words start dim and brighten in reading order, tied to the scroll position
 * (scroll back and they dim again). Accent words light up in brand blue.
 *
 * Screen readers get the sentence once, whole; the per-word spans are hidden
 * from them. Under prefers-reduced-motion the words are simply lit (CSS, in
 * globals.css — the server can't know the setting, so it isn't a render
 * branch).
 */

const STATEMENT: Array<{ text: string; accent?: boolean }> = [
  { text: "A figure for your shelf, a part for your car, a model for your project. Every piece starts as a digital model, is" },
  { text: "printed", accent: true },
  { text: "layer by layer and" },
  { text: "finished", accent: true },
  { text: "by hand." },
];

const WORDS = STATEMENT.flatMap(({ text, accent }) =>
  text.split(" ").map((word) => ({ word, accent: !!accent })),
);
const SENTENCE = STATEMENT.map((s) => s.text).join(" ");

/** How much of the scroll range each word takes to light up (0..1). */
const WORD_SPAN = 0.14;

export function ScrollStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  // 0 when the sentence's top is 85% down the screen, 1 when its bottom
  // passes the middle: it finishes lighting up while it's still easy to read.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  return (
    <section className="py-16 sm:py-24 lg:py-36">
      <Container>
        <Eyebrow>Made to order</Eyebrow>
        <p
          ref={ref}
          className="scroll-statement font-display mt-5 max-w-5xl text-[clamp(1.75rem,4.2vw,3.5rem)] leading-[1.14] font-medium tracking-[-0.025em]"
        >
          <span className="sr-only">{SENTENCE}</span>
          {WORDS.map(({ word, accent }, i) => {
            const start = (i / WORDS.length) * (1 - WORD_SPAN);
            return (
              <Word
                key={i}
                progress={scrollYProgress}
                range={[start, start + WORD_SPAN]}
                accent={accent}
              >
                {word}
              </Word>
            );
          })}
        </p>
      </Container>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
  accent,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <>
      <m.span
        aria-hidden
        style={{ opacity }}
        className={accent ? "text-gradient-brand" : undefined}
      >
        {children}
      </m.span>{" "}
    </>
  );
}
