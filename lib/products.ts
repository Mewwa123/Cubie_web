import type { MaterialId } from "./materials";
import productData from "./products.data.json";

/**
 * The catalogue: types, labels and helpers. The products themselves live in
 * content/products/ (one JSON file each), editable through the admin page.
 *
 * Each product is shown with real photos (in /public/photos), grouped by
 * finish — a plain 3D print and/or a hand-painted one. If a finish has no
 * photos yet, the product page shows the other finish's photos with a note,
 * so you can list a piece as soon as you have one good picture of it.
 *
 * Optional extras per product:
 *   prices — in LKR, one per finish (hand-painting costs more). Leave a
 *            finish's price out and that finish shows "Price on request"
 *   model  — a 3D model; when present, the product page adds a live viewer
 *            (see public/models/README.md for adding .glb files)
 *
 * Figures are fan-made, so each one is named after its character, with the
 * series alongside. The site carries a "fan-made, unofficial" note (Footer,
 * product page) — keep it if you add more.
 */

export type ProductCategory = "anime" | "gaming" | "fantasy" | "accessory";

/**
 * Whether the shop can hand this over today.
 *   in-stock      — finished and ready to go
 *   made-to-order — we print (and paint) it when you ask
 *   sold-out      — stays listed, but the enquiry asks when it's back
 */
export type Availability = "in-stock" | "made-to-order" | "sold-out";

/**
 * How a piece is finished. Every product can be ordered either way.
 *   printed      — straight from the printer, cleaned up by hand
 *   hand-painted — painted by hand after printing; quoted per piece
 */
export type Finish = "printed" | "hand-painted";

/** Procedural stand-ins for the optional 3D viewer. */
export type ProceduralShape =
  | "voxel-cube"
  | "torus-knot"
  | "gear"
  | "vase"
  | "lattice"
  | "planter"
  | "bracket"
  | "icosa";

/** Optional live 3D model for a product. */
export interface ProductModel3D {
  /** Fallback geometry if `path` is missing or fails to load. */
  shape: ProceduralShape;
  /** A .glb in /public/models — e.g. exported from the STL you print from. */
  path?: string;
  materials: MaterialId[];
  defaultMaterial: MaterialId;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  /** The series the character is from, e.g. "One Piece". Drives the shop filter. */
  series?: string;
  /** Approximate height, shown on cards and the product page, e.g. "about 18 cm". */
  height?: string;
  availability: Availability;
  /**
   * Prices in LKR, per finish — e.g. { printed: 4500, "hand-painted": 9500 }.
   * Any finish left out shows "Price on request".
   */
  prices?: Partial<Record<Finish, number>>;
  /** Photos per finish, first one is the main image for that finish. */
  photos: Partial<Record<Finish, string[]>>;
  /** Grid and link-preview image. Defaults to the first photo. */
  image?: string;
  /** Optional facts for the details list, e.g. { label: "Height", value: "about 20 cm" }. */
  details?: Array<{ label: string; value: string }>;
  model?: ProductModel3D;
  featured?: boolean;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  anime: "Anime figures",
  gaming: "Game figures",
  fantasy: "Fantasy figures",
  accessory: "Accessories",
};

export const FINISHES: Record<Finish, { name: string; blurb: string }> = {
  printed: {
    name: "3D printed",
    blurb: "Clean and precise, straight from the printer — supports removed and edges tidied by hand.",
  },
  "hand-painted": {
    name: "Hand-painted",
    blurb:
      "Painted by hand after printing, with the detail brought out brush by brush. Every piece is one of a kind.",
  },
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  "in-stock": "In stock",
  "made-to-order": "Made to order",
  "sold-out": "Sold out",
};

/**
 * Built from content/products/*.json by scripts/build-products.mjs (runs
 * before every dev start and build). Add or edit products there, or through
 * the admin page at /admin.
 */
export const PRODUCTS = productData as Product[];
export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getFeatured(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

/** Same series first, then the same kind of figure, then the rest. */
export function getRelated(id: string, limit = 3): Product[] {
  const current = getProduct(id);
  if (!current) return PRODUCTS.slice(0, limit);
  const rank = (p: Product) =>
    current.series && p.series === current.series ? 0 : p.category === current.category ? 1 : 2;
  return PRODUCTS.filter((p) => p.id !== id)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map(({ p }) => p)
    .slice(0, limit);
}

/** Label for figures without a series, in the shop filter. */
export const OTHER_SERIES = "Other";

/** Every series in the catalogue, in catalogue order; "Other" last if needed. */
export function seriesList(): string[] {
  const named = [...new Set(PRODUCTS.map((p) => p.series).filter((s): s is string => !!s))];
  return PRODUCTS.some((p) => !p.series) ? [...named, OTHER_SERIES] : named;
}

/** URL-safe key for a series, for ?series= links: "Hunter × Hunter" → "hunter-x-hunter". */
export function seriesSlug(series: string): string {
  return series
    .toLowerCase()
    .normalize("NFKD")
    .replace(/×/g, "x")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The finishes a product has photos for, hand-painted first. */
export function photographedFinishes(product: Product): Finish[] {
  return (["hand-painted", "printed"] as Finish[]).filter((f) => product.photos[f]?.length);
}

/**
 * Photos to show for a finish. If that finish hasn't been photographed yet,
 * returns the other finish's photos and says so via `shownAs`.
 */
export function photosFor(product: Product, finish: Finish): { photos: string[]; shownAs: Finish } {
  const own = product.photos[finish];
  if (own?.length) return { photos: own, shownAs: finish };
  const other: Finish = finish === "printed" ? "hand-painted" : "printed";
  return { photos: product.photos[other] ?? [], shownAs: other };
}

/** Grid / link-preview image. */
export function cardImage(product: Product): string | undefined {
  return product.image ?? product.photos["hand-painted"]?.[0] ?? product.photos.printed?.[0];
}

/** Sri Lankan rupees, whole numbers: 4500 → "LKR 4,500". */
export function formatPrice(lkr: number): string {
  return `LKR ${Math.round(lkr).toLocaleString("en-US")}`;
}

/** The price for one finish, if set. */
export function priceFor(product: Product, finish: Finish): number | undefined {
  return product.prices?.[finish];
}

/** Cheapest price across finishes, if any are set. */
export function lowestPrice(product: Product): number | undefined {
  const values = Object.values(product.prices ?? {}).filter((v): v is number => v != null);
  return values.length ? Math.min(...values) : undefined;
}

/**
 * Price text.
 *  - With a finish: that finish's price, e.g. "LKR 9,500".
 *  - Without (grid cards): "From LKR 4,500" when the finishes differ,
 *    or the single price when there's only one.
 *  - "Price on request" when nothing is set.
 */
export function priceLabel(product: Product, finish?: Finish): string {
  if (finish) {
    const price = priceFor(product, finish);
    return price != null ? formatPrice(price) : "Price on request";
  }
  const values = Object.values(product.prices ?? {}).filter((v): v is number => v != null);
  if (!values.length) return "Price on request";
  const min = Math.min(...values);
  return values.some((v) => v !== min) ? `From ${formatPrice(min)}` : formatPrice(min);
}
