import Image from "next/image";
import logo from "@/public/brand/cubie-logo.png";

/**
 * The Cubie logo (public/brand/cubie-logo.png — transparent PNG, trimmed).
 *
 * Imported statically so Next knows its dimensions (no layout shift) and
 * serves a resized WebP/AVIF rather than the 1200px master. The image already
 * contains the "CUBIE" wordmark, so the alt text carries the name.
 */
export function Logo({
  className = "",
  height = 30,
  preload = false,
}: {
  className?: string;
  /** Rendered height in CSS pixels; width follows the logo's aspect ratio. */
  height?: number;
  /** Set on the navbar instance, which is above the fold on every page. */
  preload?: boolean;
}) {
  return (
    <Image
      src={logo}
      alt="Cubie"
      height={height}
      width={Math.round((height * logo.width) / logo.height)}
      preload={preload}
      className={`h-auto select-none ${className}`}
    />
  );
}
