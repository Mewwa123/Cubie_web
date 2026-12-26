"use client";

import { useEffect } from "react";

/**
 * Reveal-on-scroll for the whole site, driven by attributes in the markup so
 * sections can stay Server Components:
 *
 *   data-reveal            the element rises and fades in as it enters
 *   data-reveal="stagger"  its children do, one after another
 *   data-rule              (inside either) a line that draws in, left to right
 *
 * The motion itself is CSS (globals.css, "Scroll reveal"); this only adds
 * `is-in` when an element scrolls into view, then `is-done` once it has
 * finished, which drops the reveal transition so the element's own hover
 * transitions work as normal.
 *
 * Nothing is hidden until this has run, so the server HTML is fully visible
 * without JavaScript. Anything already on screen at that moment is simply
 * shown — it never blinks out and back in. Elements added later (another
 * page, a filtered grid) are picked up by a MutationObserver.
 *
 * React owns each element's className, so a re-render (or a live reload while
 * developing) can wipe the added classes. Anything already revealed is
 * remembered and gets its classes straight back, so it can never vanish.
 */

const SELECTOR = "[data-reveal]";
/** Stagger step between children, and the cap (matches the --i rules in globals.css). */
const STEP_MS = 90;
const MAX_STAGGER = 8;
/** Longest reveal transition, incl. a drawn rule's extra delay. */
const DURATION_MS = 1300;

export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const timers = new Set<number>();
    const revealed = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          revealed.add(el);
          el.classList.add("is-in");
          const steps = el.dataset.reveal === "stagger" ? Math.min(el.children.length, MAX_STAGGER) : 1;
          const id = window.setTimeout(() => {
            el.classList.add("is-done");
            timers.delete(id);
          }, DURATION_MS + (steps - 1) * STEP_MS);
          timers.add(id);
        }
      },
      // Trigger as soon as the element is just inside the bottom edge, so a
      // section peeking in below the fold never looks empty.
      { rootMargin: "0px 0px -4% 0px" },
    );

    const prepare = (el: HTMLElement, onLoad: boolean) => {
      // Already shown (e.g. by an earlier run of this effect): just remember it.
      if (el.classList.contains("is-in")) {
        revealed.add(el);
        return;
      }
      if (onLoad && el.getBoundingClientRect().top < window.innerHeight * 0.88) {
        revealed.add(el);
        el.classList.add("is-in", "is-done");
        return;
      }
      io.observe(el);
    };

    document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => prepare(el, true));
    // Only now may CSS hide what hasn't been revealed yet.
    root.classList.add("reveal-on");

    const mo = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes") {
          const el = mutation.target as HTMLElement;
          if (revealed.has(el) && !el.classList.contains("is-in")) el.classList.add("is-in", "is-done");
          continue;
        }
        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches(SELECTOR)) prepare(node, false);
          node.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => prepare(el, false));
        }
      }
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      io.disconnect();
      mo.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      root.classList.remove("reveal-on");
    };
  }, []);

  return null;
}
