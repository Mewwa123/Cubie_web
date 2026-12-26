/**
 * Makes the smaller copies and blur previews for every photo in public/photos.
 *
 *   npm run photos
 *
 * Runs automatically before every dev start and build (so photos added
 * through the admin page are covered on GitHub too). For each photo it writes
 * photo-400.webp and photo-800.webp next to it, which lib/image-loader.ts
 * serves to smaller screens, and a tiny blurred preview into
 * lib/photo-blur.json that shows instantly while the real photo loads.
 *
 * - Copies that are already up to date are skipped, so it's quick.
 * - A JPG or PNG also gets photo-1200.webp, served instead of the original.
 * - A WebP wider than 1200px is shrunk in place to 1200px wide.
 * - Pass --force to rebuild every copy.
 */
import { readdir, stat, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

// sharp's ESM entry needs a newer Node; the CommonJS build works everywhere.
const sharp = createRequire(import.meta.url)("sharp");

const DIR = "public/photos";
const WIDTHS = [400, 800];
const MAX_WIDTH = 1200;
const FORCE = process.argv.includes("--force");
const WEBP = { quality: 74, effort: 6, smartSubsample: true };

const isCopy = (f) => /-(400|800|1200)\.webp$/.test(f);
const files = (await readdir(DIR)).filter((f) => /\.(webp|jpe?g|png)$/i.test(f) && !isCopy(f));

/** Is the copy missing or older than its photo? (5s slack for git checkouts.) */
async function stale(copy, srcTime) {
  if (FORCE) return true;
  try {
    return (await stat(copy)).mtimeMs < srcTime - 5000;
  } catch {
    return true;
  }
}

const blur = {};
let made = 0;
for (const file of files.sort()) {
  const src = path.join(DIR, file);
  const base = file.replace(/\.[^.]+$/, "");
  const isWebp = /\.webp$/i.test(file);
  let { width } = await sharp(src).metadata();

  // An oversized WebP (e.g. straight from a phone) is shrunk once, in place.
  if (isWebp && width > MAX_WIDTH) {
    const tmp = `${src}.tmp`;
    await sharp(src).rotate().resize({ width: MAX_WIDTH }).webp({ quality: 78, effort: 6, smartSubsample: true }).toFile(tmp);
    await rename(tmp, src);
    width = MAX_WIDTH;
    console.log("↘", file, `shrunk to ${MAX_WIDTH}px wide`);
  }
  const srcTime = (await stat(src)).mtimeMs;

  const widths = isWebp ? WIDTHS : [...WIDTHS, MAX_WIDTH];
  for (const w of widths) {
    const out = path.join(DIR, `${base}-${w}.webp`);
    if (!(await stale(out, srcTime))) continue;
    // Never upscale: a photo narrower than the copy just gets re-encoded.
    await sharp(src).rotate().resize({ width: Math.min(w, width) }).webp(WEBP).toFile(out);
    made++;
  }

  const tiny = await sharp(src).rotate().resize({ width: 12 }).webp({ quality: 40 }).toBuffer();
  blur[`/photos/${file}`] = `data:image/webp;base64,${tiny.toString("base64")}`;
}

await writeFile("lib/photo-blur.json", JSON.stringify(blur, null, 0) + "\n");
console.log(`${files.length} photos: ${made} new copies, blur previews → lib/photo-blur.json`);
