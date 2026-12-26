"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Weighted, gliding wheel scrolling (Lenis). Touch keeps the phone's own
 * native scrolling, which already feels right; reduced-motion users get plain
 * browser scrolling.
 *
 * Scroll effects elsewhere (framer-motion's useScroll, CSS scroll timelines,
 * IntersectionObserver) all read the real scroll position, which Lenis moves,
 * so they need nothing special.
 *
 * Anything that wants the wheel for itself (a zoomable 3D viewer) opts out
 * with the `data-lenis-prevent` attribute.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.2,
      // Expo-out: a quick response that settles softly.
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      autoRaf: true,
      // In-page links (#finishes…) glide too. Lenis honours each section's
      // scroll-margin-top (scroll-mt-20), which keeps it clear of the navbar.
      anchors: true,
      stopInertiaOnNavigate: true,
    });
    return () => lenis.destroy();
  }, []);

  return null;
}
