import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { OTHER_SERIES, seriesList, seriesSlug } from "@/lib/products";
import { SHOP, enquiryLinks } from "@/lib/shop";

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Printables", href: "https://printables.com" },
];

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
              <a href={links.mailto} className="block w-fit py-1.5 transition-colors hover:text-bone">
                {SHOP.email}
              </a>
              {/* Readable as text too: tel: often does nothing on a desktop. */}
              <a href={links.tel} className="block w-fit py-1.5 transition-colors hover:text-bone">
                {SHOP.phoneDisplay}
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
