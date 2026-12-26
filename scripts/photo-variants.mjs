/**
 * Makes the smaller copies and blur previews for every photo in public/photos.
 *
 *   npm run photos
 *
 * For each photo.webp it writes photo-400.webp and photo-800.webp (widths in
 * px) next to it, which lib/image-loader.ts serves to smaller screens, and a
 * tiny blurred preview into lib/photo-blur.json that shows instantly while the
 * real photo loads. Run it again after adding or replacing a photo.
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

// sharp's ESM entry needs a newer Node; the CommonJS build works everywhere.
const sharp = createRequire(import.meta.url)("sharp");

const DIR = "public/photos";
const WIDTHS = [400, 800];

const files = (await readdir(DIR)).filter(
  (f) => f.endsWith(".webp") && !WIDTHS.some((w) => f.endsWith(`-${w}.webp`)),
);

const blur = {};
for (const file of files.sort()) {
  const src = path.join(DIR, file);
  const base = file.replace(/\.webp$/, "");
  const { width } = await sharp(src).metadata();

  for (const w of WIDTHS) {
    // Never upscale: a photo narrower than the variant just gets a copy.
    await sharp(src)
      .resize({ width: Math.min(w, width) })
      .webp({ quality: 74, effort: 6, smartSubsample: true })
      .toFile(path.join(DIR, `${base}-${w}.webp`));
  }

  const tiny = await sharp(src).resize({ width: 12 }).webp({ quality: 40 }).toBuffer();
  blur[`/photos/${file}`] = `data:image/webp;base64,${tiny.toString("base64")}`;
  console.log("✓", file);
}

await writeFile("lib/photo-blur.json", JSON.stringify(blur, null, 0) + "\n");
console.log(`\n${files.length} photos → ${WIDTHS.join("/")}px copies + lib/photo-blur.json`);
