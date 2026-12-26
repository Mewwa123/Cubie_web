/**
 * Hero art for the Custom Print page: a bracket on a blueprint grid. Its
 * outline is drawn, then it's "printed" layer by layer while the nozzle line
 * climbs, dimensions appear and it's marked ready. Pure SVG + CSS (see the
 * .cp-* rules in globals.css); loops every 7s, and shows the finished part
 * for reduced motion.
 */

/** An L-shaped mounting bracket with three holes (holes cut by evenodd). */
const BRACKET =
  "M92 70 H162 V196 H318 V256 H92 Z " +
  "M127 112 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 Z " +
  "M212 226 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z " +
  "M276 226 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z";

const CHIPS = [
  { label: "bracket.stl", sub: "3D file", icon: "file", className: "top-[7%] -left-[4%] sm:-left-[8%]" },
  { label: "3 photos", sub: "with a ruler", icon: "photo", className: "top-[27%] -right-[3%] sm:-right-[7%]" },
  { label: "42 × 18 mm", sub: "measurements", icon: "ruler", className: "-bottom-[6%] -right-[2%] sm:-right-[6%]" },
] as const;

export function CustomPrintVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[480px]" aria-hidden>
      <div className="cp-grid relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-graphite ring-1 ring-white/[0.08]">
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />

        <svg viewBox="0 40 400 320" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id="cp-layers" width="8" height="5" patternUnits="userSpaceOnUse">
              <rect width="8" height="5" fill="#2f6fe8" />
              <rect width="8" height="1.2" fill="#5f9cff" />
            </pattern>
            <clipPath id="cp-shape">
              <path d={BRACKET} clipRule="evenodd" />
            </clipPath>
          </defs>

          <g transform="translate(0 30)">
            {/* Print bed */}
            <rect x="62" y="262" width="276" height="8" rx="4" className="fill-white/10" />

            {/* Printed layers, revealed bottom-up */}
            <g clipPath="url(#cp-shape)">
              <rect x="80" y="60" width="250" height="200" fill="url(#cp-layers)" className="cp-fill" />
            </g>

            {/* The nozzle line, climbing with the print */}
            <g className="cp-nozzle">
              <rect x="80" y="254" width="250" height="2" rx="1" fill="#9dc3ff" opacity="0.9" />
              <rect x="80" y="250" width="250" height="10" rx="5" fill="#5f9cff" opacity="0.25" />
            </g>

            {/* Outline, drawn first */}
            <path
              d={BRACKET}
              pathLength={1}
              fill="none"
              stroke="#9dc3ff"
              strokeWidth="2"
              strokeLinejoin="round"
              className="cp-outline"
            />

            {/* Dimensions */}
            <g className="cp-dims" fill="#9dc3ff" stroke="#9dc3ff" fontFamily="var(--font-sans)" fontSize="12">
              <path d="M92 290 H318 M92 284 V296 M318 284 V296" strokeWidth="1" opacity="0.7" />
              <text x="205" y="310" textAnchor="middle" stroke="none">42 mm</text>
              <path d="M340 196 V256 M334 196 H346 M334 256 H346" strokeWidth="1" opacity="0.7" />
              <text x="352" y="230" stroke="none">18</text>
            </g>
          </g>
        </svg>

        {/* Status pill */}
        <div className="absolute top-5 right-5 flex items-center gap-2 rounded-full bg-void/70 px-3 py-1.5 text-xs text-bone-dim ring-1 ring-white/10 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="cp-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="grid">
            <span className="cp-status-printing [grid-area:1/1]">Printing…</span>
            <span className="cp-status-ready [grid-area:1/1] text-bone">Ready</span>
          </span>
        </div>
      </div>

      {/* What a customer sends us, floating around the part */}
      {CHIPS.map((chip, i) => (
        <div
          key={chip.label}
          className={`cp-chip absolute flex items-center gap-2 rounded-xl bg-charcoal/90 py-1.5 pr-3 pl-1.5 sm:gap-3 sm:rounded-2xl sm:py-2.5 sm:pr-4 sm:pl-2.5 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.8)] ring-1 ring-white/10 backdrop-blur ${chip.className}`}
          style={{ animationDelay: `${i * -2}s` }}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 text-accent sm:h-9 sm:w-9 sm:rounded-xl">
            <ChipIcon name={chip.icon} />
          </span>
          <span className="leading-tight">
            <span className="block text-xs font-medium text-bone sm:text-sm">{chip.label}</span>
            <span className="hidden text-xs text-bone-faint sm:block">{chip.sub}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function ChipIcon({ name }: { name: "file" | "photo" | "ruler" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {name === "file" && (
        <>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M12 11l3 1.7v3.6L12 18l-3-1.7v-3.6z" />
        </>
      )}
      {name === "photo" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.8" />
          <path d="m21 16-5-5-8 8" />
        </>
      )}
      {name === "ruler" && (
        <>
          <path d="M3 16.5 16.5 3 21 7.5 7.5 21z" />
          <path d="m7 13 2 2M10 10l2 2M13 7l2 2" />
        </>
      )}
    </svg>
  );
}
