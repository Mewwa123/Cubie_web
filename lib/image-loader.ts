/**
 * next/image loader for the static export. There's no image-optimisation
 * server on a static host, so the resized copies are made ahead of time
 * (`npm run photos` writes photo-400.webp and photo-800.webp beside each
 * photo) and this picks the smallest one that's wide enough. Everything is
 * prefixed with the base path (e.g. "/Cubie_web" on GitHub Pages).
 */
const PHOTO_WIDTHS = [400, 800];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  // Statically imported images (e.g. the navbar logo) already carry the base.
  const path = base && src.startsWith(`${base}/`) ? src.slice(base.length) : src;

  const photo = path.match(/^(\/photos\/.+)\.(webp|jpe?g|png)$/i);
  if (photo) {
    const fit = PHOTO_WIDTHS.find((w) => width <= w);
    if (fit) return `${base}${photo[1]}-${fit}.webp`;
    // Wider than every copy: a WebP original (up to 1200px) is served as-is;
    // a JPG/PNG (e.g. uploaded through the admin) has a 1200px WebP made for it.
    if (photo[2].toLowerCase() !== "webp") return `${base}${photo[1]}-1200.webp`;
  }

  // The host ignores the query; it keeps srcset entries distinct (and tells
  // next/image the loader handles width).
  return `${base}${path}?w=${width}`;
}
