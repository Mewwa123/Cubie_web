import { AVAILABILITY_LABELS, type Availability } from "@/lib/products";

/**
 * Whether the shop can hand this over today.
 *
 * Colour carries meaning here, so the label is always spelled out as well —
 * "In stock" / "Made to order" / "Sold out" — rather than relying on a dot
 * someone has to decode.
 */

const STYLES: Record<Availability, { pill: string; dot: string }> = {
  "in-stock": { pill: "bg-success/12 text-success", dot: "bg-success" },
  "made-to-order": { pill: "bg-white/[0.07] text-bone-dim", dot: "bg-bone-dim" },
  "sold-out": { pill: "bg-white/[0.05] text-bone-faint", dot: "bg-bone-faint" },
};

export function AvailabilityPill({
  availability,
  className = "",
}: {
  availability: Availability;
  className?: string;
}) {
  const style = STYLES[availability];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-sm ${style.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
      {AVAILABILITY_LABELS[availability]}
    </span>
  );
}
