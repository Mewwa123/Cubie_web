"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m, useInView, useReducedMotion } from "framer-motion";
import { blurProps } from "@/lib/photo-blur";

/**
 * A fanned stack of photos that shuffles on a timer: the right-hand card
 * slides to the front, the front card drops back to the left, and a hidden
 * card comes out from behind on the right. Pauses on hover, off-screen and
 * for reduced motion.
 */

type Photo = { src: string; alt: string };

/** Seconds per move. */
const DURATION = 1.2;

/** Stacking per position: front on top, then left, then right, then hidden. */
function layer(pos: number, count: number) {
  if (pos === 0) return 40;
  if (pos === count - 1) return 30;
  if (pos === 1) return 20;
  return 10;
}

/** Where each position in the deck sits. 0 = front, 1 = right, last = left. */
function slot(pos: number, count: number) {
  if (pos === 0) return { x: "-50%", y: "0%", rotate: 0, scale: 1, opacity: 1 };
  if (pos === 1) return { x: "2%", y: "1%", rotate: 7, scale: 0.84, opacity: 1 };
  if (pos === count - 1) return { x: "-102%", y: "1%", rotate: -7, scale: 0.84, opacity: 1 };
  return { x: "-50%", y: "2%", rotate: 0, scale: 0.72, opacity: 0 };
}

export function ShuffleStack({ photos, interval = 3200 }: { photos: Photo[]; interval?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [offset, setOffset] = useState(0);
  const [hover, setHover] = useState(false);
  // Stacking order lags the move by half: cards swap layers only at the
  // midpoint, when the incoming card has swung out to the side and nothing
  // overlaps, so no card ever pops through another.
  const [layerOffset, setLayerOffset] = useState(0);
  const running = inView && !reduce && !hover;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setOffset((o) => o + 1), interval);
    return () => clearInterval(id);
  }, [running, interval]);

  useEffect(() => {
    const id = setTimeout(() => setLayerOffset(offset), (DURATION * 1000) / 2);
    return () => clearTimeout(id);
  }, [offset]);

  const count = photos.length;

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="relative mx-auto aspect-[3/2] w-full max-w-[520px]"
    >
      {photos.map((photo, i) => {
        const pos = (((i - offset) % count) + count) % count;
        const rest = slot(pos, count);
        const zIndex = layer((((i - layerOffset) % count) + count) % count, count);
        // The card coming to the front swings out to the right first, then
        // in over the top, like a card pulled from a deck.
        const target =
          pos === 0 && offset > 0
            ? { ...rest, x: [null, "24%", "-50%"], rotate: [null, 11, 0], scale: [null, 0.9, 1] }
            : rest;
        return (
          <m.div
            key={photo.src}
            initial={false}
            animate={target}
            transition={
              pos === 0 && offset > 0
                ? { duration: DURATION, times: [0, 0.5, 1], ease: ["easeOut", "easeInOut"] }
                : { duration: DURATION, ease: [0.65, 0, 0.35, 1] }
            }
            style={{ zIndex }}
            className="absolute top-0 left-1/2 aspect-[4/5] w-1/2 overflow-hidden will-change-transform [backface-visibility:hidden] rounded-3xl bg-graphite shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
          >
            <Image
              src={photo.src}
              {...blurProps(photo.src)}
              alt={photo.alt}
              fill
              preload={i === 0}
              sizes="(min-width: 1024px) 270px, 50vw"
              className="object-cover"
            />
          </m.div>
        );
      })}
    </div>
  );
}
