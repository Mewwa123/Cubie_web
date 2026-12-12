#!/usr/bin/env node
/**
 * Renders a product image for every product from its 3D model.
 *
 *   1. npm run dev                      (in one terminal)
 *   2. npm run thumbnails               (in another)
 *      npm run thumbnails -- strata-vase gear-set   (just some products)
 *
 * For each product it opens the dev-only page /thumbnails?id=<id>, waits for
 * the live model to finish drawing, and saves a transparent 900×900 WebP to
 * public/products/<id>.webp. Those images are what the shop grid shows, so
 * re-run this whenever you add a product or change one's shape or model.
 *
 * Uses your installed Chrome through puppeteer-core (no 150 MB browser
 * download). Set CHROME_PATH if it isn't found, and THUMBNAIL_BASE if the dev
 * server isn't on http://localhost:3000.
 */
import puppeteer from "puppeteer-core";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "products");
const BASE = process.env.THUMBNAIL_BASE ?? "http://localhost:3000";
const SIZE = 900;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    // Windows
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    // macOS
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    // Linux
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    console.error("Couldn't find Chrome. Set CHROME_PATH to your Chrome or Edge executable.");
    process.exit(1);
  }
  return found;
}

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  // Software WebGL: slower than a GPU, but identical output on every machine.
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: SIZE, height: SIZE, deviceScaleFactor: 1 });

  // Which products? CLI args if given, otherwise the whole catalogue.
  let ids = process.argv.slice(2);
  if (ids.length === 0) {
    try {
      await page.goto(`${BASE}/thumbnails`, { waitUntil: "networkidle2", timeout: 60_000 });
    } catch {
      console.error(`Couldn't reach ${BASE}. Is \`npm run dev\` running?`);
      process.exit(1);
    }
    const json = await page.$eval("#product-ids", (el) => el.textContent).catch(() => null);
    if (!json) {
      console.error("The /thumbnails page didn't list any products. It only works under `npm run dev`.");
      process.exit(1);
    }
    ids = JSON.parse(json);
  }

  mkdirSync(OUT_DIR, { recursive: true });

  for (const id of ids) {
    process.stdout.write(`  ${id.padEnd(22)}`);
    await page.goto(`${BASE}/thumbnails?id=${encodeURIComponent(id)}`, {
      waitUntil: "networkidle2",
      timeout: 60_000,
    });

    // Set by the studio once the model has really drawn (not just mounted).
    await page.waitForSelector("html[data-thumbnail-ready]", { timeout: 60_000 });
    // A beat for shadows and the environment map to settle.
    await new Promise((r) => setTimeout(r, 600));

    // `next dev` draws its own indicator badge in the corner; keep it out of
    // the image.
    await page.evaluate(() => document.querySelectorAll("nextjs-portal").forEach((el) => el.remove()));

    const file = path.join(OUT_DIR, `${id}.webp`);
    await page.screenshot({ path: file, type: "webp", quality: 90, omitBackground: true });
    console.log(`→ public/products/${id}.webp`);
  }

  console.log(
    `\nDone. Make sure each product in lib/products.ts has  image: "/products/<id>.webp"`,
  );
} finally {
  await browser.close();
}
