/**
 * Gathers the product files into the list the site reads.
 *
 *   npm run products
 *
 * Each product is one JSON file in content/products/, edited by hand or
 * through the admin page (public/admin, Sveltia CMS). This script checks them
 * and writes lib/products.data.json in catalogue order (the "order" field,
 * then name). It runs before every dev start and build, so never edit
 * lib/products.data.json directly.
 *
 * A product with a missing name, a bad URL name (id) or a duplicate id stops
 * the build, so a broken edit can't take the live site down: GitHub keeps
 * serving the previous version until it's fixed. Smaller problems (a photo
 * file that doesn't exist, an unknown category) are warned about and fixed up.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const DIR = "content/products";
const OUT = "lib/products.data.json";
const CATEGORIES = ["anime", "gaming", "fantasy", "accessory"];
const AVAILABILITY = ["in-stock", "made-to-order", "sold-out"];

const errors = [];
const warnings = [];

/** Empty strings, null and empty lists count as "not set". */
const str = (v) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? undefined : Number(v));
const list = (v) => (Array.isArray(v) ? v.map(photoPath).filter(Boolean) : []);

/** The admin may store a photo as "/photos/x.webp" or "photos/x.webp"; the site wants the former. */
function photoPath(v) {
  const s = str(typeof v === "object" && v ? v.photo ?? v.src : v);
  if (!s) return undefined;
  return s.startsWith("/") ? s : `/${s.replace(/^public\//, "")}`;
}

const files = (await readdir(DIR)).filter((f) => f.endsWith(".json")).sort();
const products = [];

for (const file of files) {
  const where = `${DIR}/${file}`;
  let raw;
  try {
    raw = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  } catch (e) {
    errors.push(`${where}: not valid JSON (${e.message})`);
    continue;
  }

  const id = str(raw.id) ?? file.replace(/\.json$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    errors.push(`${where}: URL name "${id}" must be lowercase letters, numbers and dashes, e.g. "roronoa-zoro"`);
  }
  const name = str(raw.name);
  if (!name) errors.push(`${where}: missing a name`);

  let category = str(raw.category);
  if (!CATEGORIES.includes(category)) {
    warnings.push(`${where}: unknown category "${category}", using "anime"`);
    category = "anime";
  }
  let availability = str(raw.availability);
  if (!AVAILABILITY.includes(availability)) {
    warnings.push(`${where}: unknown availability "${availability}", using "made-to-order"`);
    availability = "made-to-order";
  }

  const photos = {};
  const painted = list(raw.handPaintedPhotos);
  const printed = list(raw.printedPhotos);
  if (painted.length) photos["hand-painted"] = painted;
  if (printed.length) photos.printed = printed;
  if (!painted.length && !printed.length) warnings.push(`${where}: no photos yet`);
  for (const p of [...painted, ...printed, photoPath(raw.image)].filter(Boolean)) {
    if (!existsSync(path.join("public", p))) warnings.push(`${where}: photo not found: ${p}`);
  }

  const prices = {};
  if (num(raw.pricePrinted) != null) prices.printed = num(raw.pricePrinted);
  if (num(raw.pricePainted) != null) prices["hand-painted"] = num(raw.pricePainted);

  const details = (Array.isArray(raw.details) ? raw.details : [])
    .map((d) => ({ label: str(d?.label), value: str(d?.value) }))
    .filter((d) => d.label && d.value);

  const product = {
    id,
    name,
    ...(str(raw.series) && { series: str(raw.series) }),
    tagline: str(raw.tagline) ?? "",
    description: str(raw.description) ?? "",
    category,
    availability,
    ...(str(raw.height) && { height: str(raw.height) }),
    ...(Object.keys(prices).length && { prices }),
    photos,
    ...(photoPath(raw.image) && { image: photoPath(raw.image) }),
    ...(details.length && { details }),
    ...(raw.model && { model: raw.model }),
    ...(raw.featured === true && { featured: true }),
  };
  products.push({ product, order: num(raw.order) ?? 1000 });
}

const seen = new Set();
for (const { product } of products) {
  if (seen.has(product.id)) errors.push(`two products share the URL name "${product.id}"`);
  seen.add(product.id);
}

for (const w of warnings) console.warn("⚠", w);
if (errors.length) {
  for (const e of errors) console.error("✗", e);
  console.error(`\nProducts not built: fix the ${errors.length} problem(s) above.`);
  process.exit(1);
}

products.sort((a, b) => a.order - b.order || a.product.name.localeCompare(b.product.name));
await writeFile(OUT, JSON.stringify(products.map((p) => p.product), null, 2) + "\n");
console.log(`${products.length} products → ${OUT}`);
