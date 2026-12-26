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
import { blurProps } from "@/lib/photo-blur";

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
  // Series and size under the name, e.g. "One Piece · about 18 cm".
  const meta = [product.series, product.height].filter(Boolean).join(" · ");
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
            {...blurProps(image)}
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

        {/* Keep the pills readable over bright photos */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-void/45 to-transparent" />
        {handPainted && (
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-void/55 to-transparent" />
        )}

        {/* One pill per corner, so they never stack over the figure on a narrow card. */}
        <span className="absolute top-2.5 left-2.5 rounded-full bg-void/65 backdrop-blur-sm sm:top-3 sm:left-3">
          <AvailabilityPill availability={product.availability} className="max-sm:px-2 max-sm:text-[11px]" />
        </span>
        {handPainted && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-void/60 px-2 py-1 text-[11px] font-medium text-sky backdrop-blur-sm sm:bottom-3 sm:left-3 sm:px-2.5 sm:text-xs">
            Hand-painted
          </span>
        )}
      </div>

      <div className="mt-3 px-0.5 sm:mt-3.5">
        {/* Two lines on narrow phone cards rather than cutting the name off. */}
        <h3 className="font-display line-clamp-2 text-[15px] leading-snug font-medium text-bone transition-colors group-hover:text-accent-hot sm:truncate sm:text-lg sm:leading-normal">
          {product.name}
        </h3>
        {meta ? (
          <p className="mt-0.5 truncate text-[13px] text-bone-faint sm:text-sm">{meta}</p>
        ) : (
          <p className="mt-0.5 hidden truncate text-sm text-bone-faint sm:block">{product.tagline}</p>
        )}

        {/* One line per priced finish; falls back to "Price on request". */}
        {pricedFinishes.length > 0 ? (
          <dl className="mt-2 space-y-1 sm:mt-2.5">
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
          <p className="mt-1.5 text-sm text-bone-dim sm:mt-2.5">Price on request</p>
        )}
      </div>
    </IntentLink>
  );
}
