import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";

/**
 * A photo slot.
 *
 * The repo ships with no photography, so when `src` is omitted this renders a
 * quiet placeholder that holds the right aspect ratio and shows what the photo
 * should be of. Drop a file into /public/photos and pass
 * `src="/photos/your-file.jpg"` to swap in the real thing.
 */
export function PhotoTile({
  src,
  alt,
  caption,
  aspect = "4/3",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  className = "",
  preload = false,
  zoom = false,
}: {
  src?: string;
  alt: string;
  caption?: string;
  aspect?: "4/3" | "3/4" | "1/1" | "16/9";
  sizes?: string;
  className?: string;
  /** Next 16's replacement for the deprecated `priority` prop. */
  preload?: boolean;
  /** Start slightly zoomed in and settle as it scrolls into view. */
  zoom?: boolean;
}) {
  const aspectClass = {
    "4/3": "aspect-4/3",
    "3/4": "aspect-3/4",
    "1/1": "aspect-square",
    "16/9": "aspect-video",
  }[aspect];

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl bg-graphite ${aspectClass} ${
        zoom ? "scroll-zoom" : ""
      } ${className}`}
    >
      {src ? (
        <Image
          src={src}
          {...blurProps(src)}
          alt={alt}
          fill
          preload={preload}
          sizes={sizes}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_25%,rgba(95,156,255,0.1),transparent_60%)] p-6">
          <span className="max-w-[85%] text-center text-xs leading-relaxed text-bone-faint">
            Photo: {alt}
          </span>
        </div>
      )}

      {caption && (
        <figcaption className="absolute bottom-3 left-3 rounded-full bg-void/70 px-3 py-1 text-xs text-bone-dim backdrop-blur-sm">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
