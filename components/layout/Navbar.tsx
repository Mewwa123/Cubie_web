"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { enquiryLinks } from "@/lib/shop";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/#services", label: "Services" },
  { href: "/custom-print", label: "Custom Print" },
  { href: "/about", label: "About" },
];

/**
 * Sticky navigation: logo, two links, one action.
 *
 * Transparent over the hero, fading to a blurred bar once the page scrolls so
 * the 3D scene behind it is never covered at rest. Under 640px the links fold
 * into a full-screen menu.
 */
export function Navbar() {
  const pathname = usePathname();
  const whatsapp = enquiryLinks().whatsapp;

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the menu is open; Escape closes it.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled || menuOpen ? "bg-void/80 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <Container className="flex h-16 items-center justify-between gap-6">
          <Link href="/" aria-label="Cubie home" onClick={() => setMenuOpen(false)}>
            <Logo preload height={36} />
          </Link>

          <nav className="hidden items-center gap-7 md:flex lg:gap-8" aria-label="Main">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                // A mouse click leaves the link focused, and Chrome then shows
                // the keyboard focus ring if a key is pressed (e.g. to scroll).
                onClick={(e) => e.detail > 0 && e.currentTarget.blur()}
                className={`text-sm transition-colors duration-200 ${
                  isActive(link.href) ? "text-bone" : "text-bone-dim hover:text-bone"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Wrapped rather than given `hidden md:inline-flex` directly: the
                button already carries `inline-flex`, and Tailwind emits it
                after `hidden`, so a utility on the element itself would lose. */}
            <span className="hidden md:block">
              <WhatsAppButton href={whatsapp} size="sm">
                WhatsApp us
              </WhatsAppButton>
            </span>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-bone active:scale-95 md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              <Hamburger open={menuOpen} />
            </button>
          </div>
        </Container>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-void/95 backdrop-blur-xl md:hidden"
          >
            <Container className="flex h-full flex-col pt-24 pb-10">
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {[{ href: "/", label: "Home" }, ...LINKS].map((link, i) => (
                  <m.div
                    key={link.href}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="font-display block py-3 text-4xl font-medium tracking-tight"
                    >
                      {link.label}
                    </Link>
                  </m.div>
                ))}
              </nav>

              <div className="mt-auto">
                <p className="mb-4 text-sm text-bone-faint">Questions about a print?</p>
                <WhatsAppButton href={whatsapp} size="lg" className="w-full">
                  Chat on WhatsApp
                </WhatsAppButton>
              </div>
            </Container>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Menu icon: three equal, bold lines that turn into an X when the menu opens. */
function Hamburger({ open }: { open: boolean }) {
  const bar =
    "absolute left-0 block h-[2.5px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";
  return (
    <span className="relative block h-[17px] w-[22px]" aria-hidden>
      <span className={`${bar} ${open ? "top-[7px] rotate-45" : "top-0"}`} />
      <span className={`${bar} top-[7px] ${open ? "scale-x-0 opacity-0" : ""}`} />
      <span className={`${bar} ${open ? "top-[7px] -rotate-45" : "top-[14px]"}`} />
    </span>
  );
}
