"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/ui/ProductGrid";
import { CATEGORY_LABELS, PRODUCTS, lowestPrice, photographedFinishes, type ProductCategory } from "@/lib/products";

/**
 * Catalogue filtering. Reads an optional `?category=` from the URL (the footer
 * links straight into a category), then keeps the choice in local state so
 * filtering is instant and doesn't trigger a navigation.
 */

type Filter = "all" | ProductCategory;
type Sort = "featured" | "hand-painted" | "price-asc" | "price-desc" | "in-stock";

// Price sorts only appear once at least one product has a price.
const HAS_PRICES = PRODUCTS.some((p) => lowestPrice(p) != null);
const SORTS: Array<{ id: Sort; label: string }> = [
  { id: "featured", label: "Featured" },
  { id: "hand-painted", label: "Hand-painted first" },
  { id: "in-stock", label: "In stock first" },
  ...(HAS_PRICES
    ? ([
        { id: "price-asc", label: "Price: low to high" },
        { id: "price-desc", label: "Price: high to low" },
      ] as const)
    : []),
];

/** Sorts on each product's cheapest price; unpriced ones go last either way. */
const priceOf = (p: (typeof PRODUCTS)[number], missing: number) => lowestPrice(p) ?? missing;

const STOCK_ORDER = { "in-stock": 0, "made-to-order": 1, "sold-out": 2 } as const;

export function ShopBrowser() {
  const searchParams = useSearchParams();
  const fromUrl = searchParams.get("category");

  const [filter, setFilter] = useState<Filter>(
    fromUrl && fromUrl in CATEGORY_LABELS ? (fromUrl as ProductCategory) : "all",
  );
  const [sort, setSort] = useState<Sort>("featured");

  const products = useMemo(() => {
    const list = filter === "all" ? [...PRODUCTS] : PRODUCTS.filter((p) => p.category === filter);

    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => priceOf(a, Infinity) - priceOf(b, Infinity));
      case "price-desc":
        return list.sort((a, b) => priceOf(b, -Infinity) - priceOf(a, -Infinity));
      case "hand-painted": {
        const painted = (p: (typeof list)[number]) =>
          photographedFinishes(p).includes("hand-painted") ? 0 : 1;
        return list.sort((a, b) => painted(a) - painted(b));
      }
      case "in-stock":
        return list.sort((a, b) => STOCK_ORDER[a.availability] - STOCK_ORDER[b.availability]);
      default:
        // Featured first, sold-out last, otherwise catalogue order.
        return list.sort(
          (a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            Number(a.availability === "sold-out") - Number(b.availability === "sold-out"),
        );
    }
  }, [filter, sort]);

  const categories: Filter[] = ["all", ...(Object.keys(CATEGORY_LABELS) as ProductCategory[])];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Bleeds to the screen edge on phones so the chips can scroll freely */}
        <div
          className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Category"
        >
          {categories.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(category)}
                className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "bg-bone text-void"
                    : "bg-white/[0.06] text-bone-dim hover:bg-white/[0.1] hover:text-bone"
                }`}
              >
                {category === "all" ? "All" : CATEGORY_LABELS[category]}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-3 text-sm text-bone-faint">
          <span className="sr-only sm:not-sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-10 rounded-full bg-white/[0.06] px-4 text-sm text-bone focus:outline-none"
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id} className="bg-charcoal">
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-6 text-sm text-bone-faint" aria-live="polite">
        {products.length} {products.length === 1 ? "piece" : "pieces"}
      </p>

      <ProductGrid products={products} className="mt-6" />
    </>
  );
}
