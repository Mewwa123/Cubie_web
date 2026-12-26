"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/ui/ProductGrid";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import {
  OTHER_SERIES,
  PRODUCTS,
  lowestPrice,
  photographedFinishes,
  seriesList,
  seriesSlug,
} from "@/lib/products";

/**
 * Catalogue filtering, by series. Reads an optional `?series=` from the URL
 * (the footer links straight into a series), then keeps the choice in local
 * state so filtering is instant and doesn't trigger a navigation.
 */

const SERIES = seriesList();

/** "all", or a series name from SERIES. */
type Filter = string;
type Sort =
  | "featured"
  | "hand-painted"
  | "price-asc"
  | "price-desc"
  | "in-stock";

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
const priceOf = (p: (typeof PRODUCTS)[number], missing: number) =>
  lowestPrice(p) ?? missing;

/** Products shown at first, and added per "Show more" click. 12 fills 2, 3 and 4 columns evenly. */
const PAGE_SIZE = 12;

const STOCK_ORDER = {
  "in-stock": 0,
  "made-to-order": 1,
  "sold-out": 2,
} as const;

export function ShopBrowser() {
  const searchParams = useSearchParams();
  const fromUrl = searchParams.get("series");

  const [filter, setFilter] = useState<Filter>(
    SERIES.find((name) => seriesSlug(name) === fromUrl) ?? "all",
  );
  const [sort, setSort] = useState<Sort>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // A new filter or sort starts again from the first page.
  const chooseFilter = (next: Filter) => {
    setFilter(next);
    setVisible(PAGE_SIZE);
  };
  const chooseSort = (next: Sort) => {
    setSort(next);
    setVisible(PAGE_SIZE);
  };

  const products = useMemo(() => {
    const list =
      filter === "all"
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => (p.series ?? OTHER_SERIES) === filter);

    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => priceOf(a, Infinity) - priceOf(b, Infinity));
      case "price-desc":
        return list.sort(
          (a, b) => priceOf(b, -Infinity) - priceOf(a, -Infinity),
        );
      case "hand-painted": {
        const painted = (p: (typeof list)[number]) =>
          photographedFinishes(p).includes("hand-painted") ? 0 : 1;
        return list.sort((a, b) => painted(a) - painted(b));
      }
      case "in-stock":
        return list.sort(
          (a, b) => STOCK_ORDER[a.availability] - STOCK_ORDER[b.availability],
        );
      default:
        // Featured first, sold-out last, otherwise catalogue order.
        return list.sort(
          (a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            Number(a.availability === "sold-out") -
              Number(b.availability === "sold-out"),
        );
    }
  }, [filter, sort]);

  const filters: Filter[] = ["all", ...SERIES];

  return (
    <>
      {/* Bleeds to the screen edge on phones so the chips can scroll freely */}
      <div
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        role="tablist"
        aria-label="Series"
      >
        {filters.map((option) => {
          const active = filter === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => chooseFilter(option)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-bone text-void"
                  : "bg-white/[0.06] text-bone-dim hover:bg-white/[0.1] hover:text-bone"
              }`}
            >
              {option === "all" ? "All" : option}
            </button>
          );
        })}
      </div>

      {/* Count on the left, sort on the right — one row at every size, with the
          "Sort by" label always shown so the menu explains itself. */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-sm text-bone-faint" aria-live="polite">
          {products.length > visible
            ? `Showing ${visible} of ${products.length} pieces`
            : `${products.length} ${products.length === 1 ? "piece" : "pieces"}`}
        </p>

        <div className="flex items-center gap-2.5 text-sm text-bone-faint">
          <span aria-hidden>Sort by</span>
          <Select
            label="Sort by"
            value={sort}
            options={SORTS}
            onChange={chooseSort}
          />
        </div>
      </div>

      <ProductGrid products={products.slice(0, visible)} className="mt-6" />

      {products.length > visible && (
        <div className="mt-10 flex justify-center sm:mt-12">
          <Button
            variant="secondary"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Show more
            <span className="text-bone-faint">
              ({Math.min(PAGE_SIZE, products.length - visible)} more)
            </span>
          </Button>
        </div>
      )}
    </>
  );
}
