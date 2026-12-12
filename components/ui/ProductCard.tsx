import Image from "next/image";
import { IntentLink } from "./IntentLink";
import { AvailabilityPill } from "./AvailabilityPill";
import {
  FINISHES,
  cardImage,
  photographedFinishes,
  priceFor,
  priceLabel,
  type Finish,
  type Product,
} from "@/lib/products";

/**
 * A catalogue card: the product photo, name and price.
 *
 * Renders on the server; the only client code is IntentLink's prefetch hook.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw",
}: {
  product: Product;
  /** next/image `sizes` hint; override when the grid is narrower or wider. */
  sizes?: string;
}) {
  const soldOut = product.availability === "sold-out";
  const image = cardImage(product);
  const handPainted = photographedFinishes(product).includes("hand-painted");
  // Printed first (usually the cheaper), then hand-painted.
  const pricedFinishes = (["printed", "hand-painted"] as Finish[]).filter(
    (f) => priceFor(product, f) != null,
  );

  return (
    <IntentLink href={`/shop/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-graphite">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes={sizes}
            className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
              soldOut ? "opacity-60 grayscale-[40%]" : ""
            }`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-bone-faint">
            Photo coming soon
          </div>
        )}

        {/* Keeps the pills readable over bright photos */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-void/50 to-transparent" />

        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          {/* Dark backing so the pill reads over bright photos */}
          <span className="rounded-full bg-void/65 backdrop-blur-sm">
            <AvailabilityPill availability={product.availability} />
          </span>
          {handPainted && (
            <span className="rounded-full bg-void/60 px-2.5 py-1 text-xs font-medium text-sky backdrop-blur-sm">
              Hand-painted
            </span>
          )}
        </div>
      </div>

      <div className="mt-3.5 px-0.5">
        <h3 className="font-display truncate font-medium text-bone transition-colors group-hover:text-accent-hot sm:text-lg">
          {product.name}
        </h3>
        <p className="mt-0.5 truncate text-sm text-bone-faint">{product.tagline}</p>

        {/* One line per priced finish; falls back to "Price on request". */}
        {pricedFinishes.length > 0 ? (
          <dl className="mt-2.5 space-y-1">
            {pricedFinishes.map((finish) => (
              <div key={finish} className="flex items-baseline justify-between gap-3 text-sm">
                <dt className="truncate text-bone-faint">
                  {/* Two-column phone cards are narrow: short labels there. */}
                  <span className="sm:hidden">{finish === "printed" ? "Printed" : "Painted"}</span>
                  <span className="hidden sm:inline">{FINISHES[finish].name}</span>
                </dt>
                <dd className="font-display shrink-0 font-semibold text-accent">
                  {priceLabel(product, finish)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2.5 text-sm text-bone-dim">Price on request</p>
        )}
      </div>
    </IntentLink>
  );
}
