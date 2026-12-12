import type { ProceduralShape } from "@/lib/products";

/**
 * Static stand-in for a 3D product, drawn as inline SVG.
 *
 * This is what renders when WebGL is unavailable, when the visitor has turned
 * 3D off, or in the moment before a lazy canvas mounts. Using vector art rather
 * than screenshots means there are no image assets in the repo, nothing to
 * license, and the poster stays crisp at any size.
 *
 * Each silhouette is drawn with horizontal layer lines so even the fallback
 * reads as "3D printed".
 */
export function ModelPoster({
  shape,
  color,
  className = "",
}: {
  shape: ProceduralShape;
  color: string;
  className?: string;
}) {
  return (
    <div
      // No background of its own — the card or viewer it sits in provides one.
      className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 55%, ${color}22, transparent 65%)`,
        }}
      />
      <svg
        viewBox="0 0 120 120"
        className="relative h-[62%] w-[62%] max-w-[220px]"
        role="img"
        aria-label="Product preview"
      >
        <defs>
          {/* Layer lines, clipped to the silhouette below. */}
          <pattern id={`layers-${shape}`} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill={color} opacity="0.85" />
            <rect width="4" height="1" fill="#000" opacity="0.28" />
          </pattern>
        </defs>
        <g fill={`url(#layers-${shape})`} stroke={color} strokeWidth="1.4" strokeLinejoin="round">
          <ShapePath shape={shape} />
        </g>
      </svg>
    </div>
  );
}

function ShapePath({ shape }: { shape: ProceduralShape }) {
  switch (shape) {
    case "voxel-cube":
      // Isometric cube: three visible faces.
      return (
        <>
          <path d="M60 18 L100 40 L60 62 L20 40 Z" opacity="0.95" />
          <path d="M20 40 L60 62 L60 104 L20 82 Z" opacity="0.75" />
          <path d="M100 40 L100 82 L60 104 L60 62 Z" opacity="0.55" />
        </>
      );

    case "torus-knot":
      return (
        <>
          <ellipse cx="60" cy="60" rx="40" ry="24" fillOpacity="0" strokeWidth="9" />
          <ellipse
            cx="60"
            cy="60"
            rx="24"
            ry="40"
            fillOpacity="0"
            strokeWidth="9"
            transform="rotate(35 60 60)"
          />
        </>
      );

    case "gear":
      return <path d={gearPath(14, 60, 60, 46, 34)} />;

    case "vase":
      return (
        <path d="M46 16 L44 30 C30 46 30 76 42 100 L78 100 C90 76 90 46 76 30 L74 16 Z" />
      );

    case "lattice":
      return (
        <>
          <path d="M60 14 L102 38 L102 82 L60 106 L18 82 L18 38 Z" fillOpacity="0.35" />
          <path d="M18 38 L60 62 L102 38 M60 62 L60 106" fill="none" strokeWidth="3" />
          <path d="M60 14 L60 62 M18 82 L60 62 L102 82" fill="none" strokeWidth="2" opacity="0.6" />
        </>
      );

    case "planter":
      return <path d="M28 34 L92 34 L80 100 L40 100 Z" />;

    case "bracket":
      return <path d="M26 20 L46 20 L46 82 L98 82 L98 100 L26 100 Z" />;

    case "icosa":
      return (
        <>
          <path d="M60 12 L104 42 L88 96 L32 96 L16 42 Z" />
          <path
            d="M60 12 L60 54 M16 42 L60 54 L104 42 M32 96 L60 54 L88 96"
            fill="none"
            strokeWidth="1.6"
            opacity="0.5"
          />
        </>
      );

    default:
      return <rect x="26" y="26" width="68" height="68" rx="6" />;
  }
}

/** Builds a gear outline as an SVG path — same trapezoidal teeth as the 3D one. */
function gearPath(teeth: number, cx: number, cy: number, outer: number, root: number): string {
  const step = (Math.PI * 2) / teeth;
  const point = (r: number, a: number) =>
    `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;

  const segments: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    segments.push(
      `${i === 0 ? "M" : "L"}${point(root, a)}`,
      `L${point(outer, a + step * 0.26)}`,
      `L${point(outer, a + step * 0.5)}`,
      `L${point(root, a + step * 0.76)}`,
    );
  }
  segments.push("Z");
  // Centre bore, drawn with the opposite winding so it cuts a hole.
  segments.push(
    `M${cx + 12} ${cy}`,
    `A12 12 0 1 0 ${cx - 12} ${cy}`,
    `A12 12 0 1 0 ${cx + 12} ${cy}`,
    "Z",
  );
  return segments.join(" ");
}
