import { ProductCard } from "./ProductCard";
import type { Product } from "@/lib/products";

/**
 * Catalogue grid: two columns on phones (a shop should feel browsable, not a
 * single endless column), three on laptops, four on wide screens.
 */
export function ProductGrid({
  products,
  columns = 4,
  className = "",
}: {
  products: Product[];
  /** Maximum columns on wide screens. */
  columns?: 3 | 4;
  className?: string;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl bg-graphite px-6 py-20 text-center">
        <p className="font-display text-lg font-medium">Nothing here just now.</p>
        <p className="mt-2 text-sm text-bone-dim">Try another category, or ask us on WhatsApp.</p>
      </div>
    );
  }

  const grid =
    columns === 4
      ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : "grid-cols-2 lg:grid-cols-3";
  const sizes =
    columns === 4
      ? "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 46vw"
      : "(min-width: 1024px) 30vw, 46vw";

  return (
    <div className={`grid gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 ${grid} ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} sizes={sizes} />
      ))}
    </div>
  );
}
