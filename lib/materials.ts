/**
 * Filament / resin catalogue.
 *
 * Each material carries two things:
 *  1. Physical numbers used by the quote calculator (density, price per kg).
 *  2. PBR parameters fed straight into `<meshPhysicalMaterial>` so that
 *     clicking a swatch visibly changes the 3D model — matte PLA really does
 *     look matte, silk really does look metallic. See
 *     `components/three/ProductModel.tsx` for where these are applied.
 */

export type MaterialId = "pla" | "petg" | "abs" | "tpu" | "silk" | "resin";

export interface Material {
  id: MaterialId;
  name: string;
  short: string;
  blurb: string;
  /** g/cm³ — used to turn print volume into weight. */
  density: number;
  /** Shop price of the raw spool, in USD per kg. */
  pricePerKg: number;
  /** Relative print speed. Flexibles and resin are slower. */
  speedFactor: number;
  /** Fed to meshPhysicalMaterial. */
  pbr: {
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    sheen: number;
    /** 0 = opaque. Resin/PETG read as slightly translucent. */
    transmission: number;
    /** Extra emissive lift so darker materials still read on a dark page. */
    emissiveIntensity: number;
  };
}

export const MATERIALS: Material[] = [
  {
    id: "pla",
    name: "Matte PLA",
    short: "PLA",
    blurb: "Our house default. Crisp detail, zero warp, plant-based. Best for display pieces.",
    density: 1.24,
    pricePerKg: 24,
    speedFactor: 1,
    pbr: {
      roughness: 0.68,
      metalness: 0,
      clearcoat: 0.05,
      clearcoatRoughness: 0.9,
      sheen: 0.1,
      transmission: 0,
      emissiveIntensity: 0.04,
    },
  },
  {
    id: "petg",
    name: "Glossy PETG",
    short: "PETG",
    blurb: "Tougher and slightly glassy. Handles sunlight, water and a drop off the desk.",
    density: 1.27,
    pricePerKg: 29,
    speedFactor: 0.92,
    pbr: {
      roughness: 0.22,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      sheen: 0.2,
      transmission: 0.06,
      emissiveIntensity: 0.05,
    },
  },
  {
    id: "abs",
    name: "Industrial ABS",
    short: "ABS",
    blurb: "Heat resistant and machinable. The one you want for parts that live in an engine bay.",
    density: 1.04,
    pricePerKg: 27,
    speedFactor: 0.85,
    pbr: {
      roughness: 0.8,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 1,
      sheen: 0,
      transmission: 0,
      emissiveIntensity: 0.03,
    },
  },
  {
    id: "tpu",
    name: "Flex TPU 95A",
    short: "TPU",
    blurb: "Rubbery and squeezable. Grips, gaskets, phone bumpers, cable keepers.",
    density: 1.21,
    pricePerKg: 42,
    speedFactor: 0.45,
    pbr: {
      roughness: 0.92,
      metalness: 0,
      clearcoat: 0.1,
      clearcoatRoughness: 0.8,
      sheen: 0.6,
      transmission: 0,
      emissiveIntensity: 0.03,
    },
  },
  {
    id: "silk",
    name: "Silk Metallic",
    short: "Silk",
    blurb: "A polished, almost cast-metal sheen straight off the bed. Pure show-off material.",
    density: 1.25,
    pricePerKg: 34,
    speedFactor: 0.95,
    pbr: {
      roughness: 0.16,
      metalness: 0.75,
      clearcoat: 0.4,
      clearcoatRoughness: 0.1,
      sheen: 0.3,
      transmission: 0,
      emissiveIntensity: 0.08,
    },
  },
  {
    id: "resin",
    name: "SLA Resin",
    short: "Resin",
    blurb: "Ultra-fine detail at 25µm. For miniatures and anything that will be hand-painted.",
    density: 1.12,
    pricePerKg: 68,
    speedFactor: 0.6,
    pbr: {
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      sheen: 0.4,
      transmission: 0.18,
      emissiveIntensity: 0.06,
    },
  },
];

export const MATERIALS_BY_ID: Record<MaterialId, Material> = MATERIALS.reduce(
  (acc, m) => ({ ...acc, [m.id]: m }),
  {} as Record<MaterialId, Material>,
);

/** Filament colourways. Purely visual — they don't change the price. */
export interface Colorway {
  id: string;
  name: string;
  hex: string;
}

export const COLORWAYS: Colorway[] = [
  // First entry is the default everywhere — the logo's wordmark blue, so the
  // product images and 3D viewer open in brand colours.
  { id: "cubie-blue", name: "Cubie Blue", hex: "#5f9cff" },
  { id: "sky", name: "Sky", hex: "#9dc3ff" },
  { id: "navy", name: "Deep Navy", hex: "#1d3f8a" },
  { id: "orange", name: "Sunset Orange", hex: "#ff6a2b" },
  { id: "bone", name: "Bone White", hex: "#f0ece4" },
  { id: "plum", name: "Deep Plum", hex: "#7b3f8f" },
  { id: "gold", name: "Brass", hex: "#c9962f" },
  { id: "signal", name: "Signal Red", hex: "#d63c3c" },
];

export const DEFAULT_COLORWAY = COLORWAYS[0];

/** Layer-height presets. Finer layers = slower print = higher price. */
export interface QualityPreset {
  id: string;
  name: string;
  layerHeightMm: number;
  /** Multiplies print time. */
  timeFactor: number;
}

export const QUALITY_PRESETS: QualityPreset[] = [
  { id: "draft", name: "Draft", layerHeightMm: 0.3, timeFactor: 0.65 },
  { id: "standard", name: "Standard", layerHeightMm: 0.2, timeFactor: 1 },
  { id: "fine", name: "Fine", layerHeightMm: 0.12, timeFactor: 1.7 },
  { id: "ultra", name: "Ultra", layerHeightMm: 0.08, timeFactor: 2.6 },
];
