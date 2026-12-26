import type { MaterialId } from "./materials";

/**
 * The catalogue.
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

export const PRODUCTS: Product[] = [
  {
    id: "asta",
    name: "Asta (Devil Union)",
    series: "Black Clover",
    tagline: "Torn wings, horns and a giant sword",
    description:
      "A dramatic battle pose with jagged wings, flame-like trails and an oversized sword planted in a rocky base. Packed with fine detail — every wing edge and flame curl prints crisp. Choose it as a clean print, or hand-painted with deep reds and blacks on the wings and a weathered finish on the blade.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      printed: ["/photos/winged-swordsman-printed.webp"],
      "hand-painted": [
        "/photos/winged-swordsman-1.webp",
        "/photos/winged-swordsman-3.webp",
        "/photos/winged-swordsman-4.webp",
        "/photos/winged-swordsman-2.webp",
      ],
    },
    image: "/photos/winged-swordsman-1.webp",
    featured: true,
  },
  {
    id: "jett",
    name: "Jett",
    series: "Valorant",
    tagline: "A blade hovering above her hand",
    description:
      "A tactical agent mid-pose, a throwing blade suspended above her open hand and a rifle at her side. Shown here as a printed piece with a dry-brushed metallic finish that picks out every fold. Also available fully hand-painted.",
    category: "gaming",
    availability: "made-to-order",
    photos: { printed: ["/photos/blade-agent-printed.webp"] },
    featured: true,
  },
  {
    id: "roronoa-zoro",
    name: "Roronoa Zoro",
    series: "One Piece",
    tagline: "Blade over the shoulder, waves at his feet",
    description:
      "A swordsman resting his blade across his shoulders, long coat flowing over a crashing-wave base. Hand-painted with skin tones, a deep green coat and a purple wave base.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/green-haired-swordsman-1.webp",
        "/photos/green-haired-swordsman-2.webp",
        "/photos/green-haired-swordsman-3.webp",
        "/photos/green-haired-swordsman-4.webp",
        "/photos/green-haired-swordsman-5.webp",
      ],
    },
    featured: true,
  },
  {
    id: "killua-zoldyck",
    name: "Killua Zoldyck",
    series: "Hunter × Hunter",
    tagline: "Hands in pockets, a leaning cross behind",
    description:
      "A relaxed standing figure with spiky white hair, hands tucked in his pockets, on a rocky graveyard base with a leaning cross and a cracked headstone. Hand-painted, with the hair texture, layered clothing and chunky shoes picked out brush by brush.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/white-haired-boy-2.webp",
        "/photos/white-haired-boy-1.webp",
        "/photos/white-haired-boy-3.webp",
        "/photos/white-haired-boy-4.webp",
      ],
    },
  },
  {
    id: "shanks",
    name: "Shanks",
    series: "One Piece",
    tagline: "Long coat, open shirt, hat in hand",
    description:
      "A captain in a long black coat holding a straw hat, with patterned trousers and boots. Hand-painted, with gold detail picked out on the trousers.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/red-haired-captain-1.webp",
        "/photos/red-haired-captain-2.webp",
        "/photos/red-haired-captain-3.webp",
      ],
    },
    featured: true,
  },
  {
    id: "killjoy",
    name: "Killjoy",
    series: "Valorant",
    tagline: "Beanie, goggles and a puffer jacket",
    description:
      "A tall standing figure in a bold puffer jacket, beanie and round goggles, arms crossed. Hand-painted with bright, saturated tones that make it a real shelf centrepiece.",
    category: "gaming",
    availability: "made-to-order",
    photos: {
      "hand-painted": ["/photos/yellow-jacket-agent-1.webp", "/photos/yellow-jacket-agent-2.webp"],
    },
  },
  {
    id: "gyro-zeppeli",
    name: "Gyro Zeppeli",
    series: "JoJo’s Bizarre Adventure",
    tagline: "Hat, cape and a relaxed pose",
    description:
      "A figure perched on a rock in a wide-brimmed hat and flowing cape, gloves and boots picked out by hand. A great piece for a shelf edge.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/seated-gunslinger-1.webp",
        "/photos/seated-gunslinger-2.webp",
        "/photos/seated-gunslinger-3.webp",
      ],
    },
  },
  {
    id: "robot-turret",
    name: "Robot Turret",
    tagline: "Four legs and a cannon",
    description:
      "A walking robot turret with a chunky cannon body on four mechanical legs. Hand-painted in dark metal tones with bright accents.",
    category: "gaming",
    availability: "made-to-order",
    photos: { "hand-painted": ["/photos/robot-turret-1.webp"] },
  },
  {
    id: "akaza",
    name: "Akaza",
    series: "Demon Slayer",
    tagline: "Fighting stance, wrapped in a blue swirl",
    description:
      "A fighter in a red vest and white trousers, fists raised in his fighting stance, with blue markings painted across his body. A swirling blue wave rises around him from the base. Hand-painted.",
    category: "anime",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/akaza-1.webp",
        "/photos/akaza-2.webp",
        "/photos/akaza-3.webp",
        "/photos/akaza-4.webp",
      ],
    },
  },
  {
    id: "caraxes",
    name: "Caraxes",
    series: "House of the Dragon",
    tagline: "Wings raised, roaring on a rock",
    description:
      "A long-necked red dragon rearing up on a rocky base, wings spread wide and tail curled down the stone. Hand-painted in deep reds and black, with a dragon crest on the base.",
    category: "fantasy",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/red-dragon-1.webp",
        "/photos/red-dragon-2.webp",
        "/photos/red-dragon-3.webp",
        "/photos/red-dragon-4.webp",
      ],
    },
  },
  {
    id: "doctor-doom",
    name: "Doctor Doom",
    series: "Marvel",
    tagline: "Skull raised high over a broken helmet",
    description:
      "Doom in his hooded, torn and wind-swept green cloak, holding a skull and spine aloft over a broken golden helmet on a rocky battlefield base. Hand-painted in metallic silver, deep green and gold, with red weathering.",
    category: "fantasy",
    availability: "made-to-order",
    photos: {
      "hand-painted": [
        "/photos/doctor-doom-1.webp",
        "/photos/doctor-doom-2.webp",
        "/photos/doctor-doom-3.webp",
      ],
    },
  },
  {
    id: "oni-mask-controller-stand",
    name: "Oni Mask Controller Stand",
    tagline: "A demon mask that holds your controller",
    description:
      "A red oni mask with white tusks and fangs, biting down on a katana, that doubles as a stand for a game controller. Hand-painted, with a gold guard on the sword.",
    category: "accessory",
    availability: "made-to-order",
    photos: {
      "hand-painted": ["/photos/oni-mask-stand-2.webp", "/photos/oni-mask-stand-1.webp"],
    },
  },
];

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
