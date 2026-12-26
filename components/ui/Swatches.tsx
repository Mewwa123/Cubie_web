"use client";

import { MATERIALS_BY_ID, type MaterialId } from "@/lib/materials";
import { FINISHES, type Finish } from "@/lib/products";

/**
 * Product option pickers. Both are pure and controlled — they just report a
 * selection; the product page feeds it into the 3D viewer, the price and the
 * WhatsApp message.
 */

export function MaterialSwatches({
  available,
  value,
  onChange,
  className = "",
}: {
  available: MaterialId[];
  value: MaterialId;
  onChange: (id: MaterialId) => void;
  className?: string;
}) {
  const selected = MATERIALS_BY_ID[value];

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Material">
        {available.map((id) => {
          const active = id === value;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(id)}
              className={`h-10 rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-bone text-void"
                  : "bg-white/[0.06] text-bone-dim hover:bg-white/[0.1] hover:text-bone"
              }`}
            >
              {MATERIALS_BY_ID[id].name}
            </button>
          );
        })}
      </div>
      {selected && <p className="mt-3 text-sm leading-relaxed text-bone-faint">{selected.blurb}</p>}
    </div>
  );
}

/** 3D printed vs hand-painted — two large, explained choices. */
export function FinishPicker({
  value,
  onChange,
  className = "",
}: {
  value: Finish;
  onChange: (finish: Finish) => void;
  className?: string;
}) {
  return (
    // Stacked in the narrow tablet column; side by side where there is room.
    <div className={`grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 ${className}`} role="radiogroup" aria-label="Finish">
      {(Object.keys(FINISHES) as Finish[]).map((id) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={`rounded-2xl p-4 text-left ring-1 transition-colors duration-200 ${
              active
                ? "bg-accent/10 ring-accent"
                : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.07] hover:ring-white/20"
            }`}
          >
            <span className="flex items-center gap-2 font-medium text-bone">
              <span
                aria-hidden
                className={`h-3.5 w-3.5 rounded-full ring-1 transition-all ${
                  active ? "bg-accent ring-accent" : "ring-bone-faint"
                }`}
              />
              {FINISHES[id].name}
            </span>
            <span className="mt-1.5 block text-sm leading-relaxed text-bone-faint">
              {FINISHES[id].blurb}
            </span>
          </button>
        );
      })}
    </div>
  );
}
