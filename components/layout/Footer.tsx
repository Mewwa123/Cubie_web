import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { CATEGORY_LABELS, type ProductCategory } from "@/lib/products";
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
  const categories = Object.entries(CATEGORY_LABELS) as Array<[ProductCategory, string]>;

  return (
    <footer className="border-t border-white/[0.06] bg-charcoal">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-bone-faint">
              3D prints and hand-painted 3D prints, made to order. Things you can hold, one layer at
              a time.
            </p>
          </div>

          <nav aria-label="Shop">
            <h3 className="text-sm font-medium text-bone">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="text-bone-faint transition-colors hover:text-bone">
                  Everything
                </Link>
              </li>
              {categories.map(([id, label]) => (
                <li key={id}>
                  <Link
                    href={`/shop?category=${id}`}
                    className="text-bone-faint transition-colors hover:text-bone"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="About">
            <h3 className="text-sm font-medium text-bone">Cubie</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/about", label: "Our workshop" },
                { href: "/#process", label: "How we print" },
                { href: "/#finishes", label: "Printed & hand-painted" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-bone-faint transition-colors hover:text-bone">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-medium text-bone">Get in touch</h3>
            <WhatsAppButton href={links.whatsapp} size="md" className="mt-4">
              Chat on WhatsApp
            </WhatsAppButton>

            <address className="mt-5 space-y-1.5 text-sm not-italic text-bone-faint">
              <a href={links.mailto} className="block transition-colors hover:text-bone">
                {SHOP.email}
              </a>
              {/* Readable as text too: tel: often does nothing on a desktop. */}
              <a href={links.tel} className="block transition-colors hover:text-bone">
                {SHOP.phoneDisplay}
              </a>
              {/* Optional — shown only once filled in, in lib/shop.ts. */}
              {SHOP.address && <p>{SHOP.address}</p>}
              {SHOP.hours && <p>{SHOP.hours}</p>}
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.06] pt-8 text-sm text-bone-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Cubie Print Co.</p>
          <ul className="flex gap-6">
            {SOCIALS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-bone"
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
