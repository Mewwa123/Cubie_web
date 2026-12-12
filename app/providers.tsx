"use client";

import type { ReactNode } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import { QualityProvider } from "@/lib/quality";

/**
 * Client-side context for the whole app. Kept in its own file so the root
 * layout can stay a Server Component.
 *
 * LazyMotion loads only framer-motion's `domAnimation` feature set — enough
 * for fades, slides and exit animations — instead of the full library. `strict`
 * makes any accidental `motion.div` throw in development, so components must
 * use the lightweight `m.div` and the saving can't silently regress.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <QualityProvider>{children}</QualityProvider>
    </LazyMotion>
  );
}
