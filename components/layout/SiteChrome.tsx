import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

/**
 * Navbar + main + footer. Used by app/(site)/layout.tsx for every public page,
 * and by app/not-found.tsx, which renders outside that route group.
 *
 * Also mounts the site-wide scroll behaviour: smooth wheel scrolling and
 * reveal-on-scroll (both render nothing).
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <ScrollReveal />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
