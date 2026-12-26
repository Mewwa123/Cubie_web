import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { OTHER_SERIES, seriesList, seriesSlug } from "@/lib/products";
import { SHOP, enquiryLinks } from "@/lib/shop";

const SOCIALS = [{ label: "Instagram", href: SHOP.instagramUrl }];

/**
 * Footer: brand, shop links, and the full contact block — WhatsApp first, with
 * email and phone written out for anyone without it.
 *
 * Renders on the server with no client JavaScript.
 */
export function Footer() {
  const links = enquiryLinks();
  // The first few series as shortcuts into the shop; "Other" isn't worth a link.
  const series = seriesList()
    .filter((name) => name !== OTHER_SERIES)
    .slice(0, 4);

  return (
    <footer className="border-t border-white/[0.06] bg-charcoal">
      <Container className="py-16 lg:py-20">
        {/* Phones: the two link lists side by side, brand and contact full width. */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.3fr] md:gap-8 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-12">
          <div className="col-span-2 sm:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-bone-faint">
              Figures, custom parts and project pieces, 3D printed to order. Things you can hold, one layer at
              a time.
            </p>
          </div>

          <nav aria-label="Shop">
            <h3 className="text-sm font-medium text-bone">Shop</h3>
            <ul className="mt-3 text-sm sm:mt-4 sm:space-y-1">
              <li>
                <Link href="/shop" className="inline-block py-1.5 text-bone-faint transition-colors hover:text-bone">
                  Everything
                </Link>
              </li>
              {series.map((label) => (
                <li key={label}>
                  <Link
                    href={`/shop?series=${seriesSlug(label)}`}
                    className="inline-block py-1.5 text-bone-faint transition-colors hover:text-bone"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="About">
            <h3 className="text-sm font-medium text-bone">Cubie</h3>
            <ul className="mt-3 text-sm sm:mt-4 sm:space-y-1">
              {[
                { href: "/#services", label: "What we print" },
                { href: "/custom-print", label: "Custom printing" },
                { href: "/about", label: "About us" },
                { href: "/#process", label: "How we print" },
                { href: "/#finishes", label: "Printed & hand-painted" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1.5 text-bone-faint transition-colors hover:text-bone">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 sm:col-span-1">
            <h3 className="text-sm font-medium text-bone">Get in touch</h3>
            <WhatsAppButton href={links.whatsapp} size="md" className="mt-4">
              Chat on WhatsApp
            </WhatsAppButton>

            <address className="mt-4 text-sm not-italic text-bone-faint">
              <a href={links.mailto} className="flex w-fit items-center gap-2 py-1.5 transition-colors hover:text-bone">
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                {SHOP.email}
              </a>
              {/* Readable as text too: tel: often does nothing on a desktop. */}
              <a href={links.tel} className="flex w-fit items-center gap-2 py-1.5 transition-colors hover:text-bone">
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
                </svg>
                {SHOP.phoneDisplay}
              </a>
              <a
                href={SHOP.instagramUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="flex w-fit items-center gap-2 py-1.5 transition-colors hover:text-bone"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7}>
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                @{SHOP.instagramHandle}
              </a>
              {/* Optional — shown only once filled in, in lib/shop.ts. */}
              {SHOP.address && <p>{SHOP.address}</p>}
              {SHOP.hours && <p>{SHOP.hours}</p>}
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.06] pt-8 text-sm text-bone-faint sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p>© {new Date().getFullYear()} Cubie Print Co.</p>
            <p className="max-w-md text-xs leading-relaxed">
              Fan-made figures. Unofficial and not affiliated with or endorsed by the original
              creators or rights holders; characters and series belong to their respective owners.
            </p>
          </div>
          <ul className="flex gap-2 sm:gap-6">
            {SOCIALS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-block py-1.5 pr-4 transition-colors hover:text-bone sm:pr-0"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
