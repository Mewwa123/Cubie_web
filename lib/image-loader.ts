/**
 * next/image loader for the static export. There's no image-optimisation
 * server on a static host, so this serves the file as-is, prefixed with the
 * base path (e.g. "/Cubie_web" on GitHub Pages). The `w` query is ignored by
 * the host; it only keeps each srcset entry distinct.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  // Statically imported images (e.g. the navbar logo) already carry the base.
  const path = base && src.startsWith(`${base}/`) ? src : `${base}${src}`;
  return `${path}?w=${width}`;
}
