import type { ReactNode } from "react";

/**
 * Shared section header: a short accent eyebrow, a large display headline and
 * an optional intro. Kept deliberately plain — the products are the visual
 * interest, not the chrome around them.
 */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  as: Heading = "h2",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  const alignment = align === "center" ? "items-center text-center mx-auto" : "items-start";

  return (
    <div data-reveal className={`flex max-w-2xl flex-col ${alignment} ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading
        className={`font-display mt-3 leading-[1.05] font-semibold tracking-[-0.02em] text-balance ${
          Heading === "h1"
            ? "text-4xl sm:text-5xl lg:text-6xl"
            : "text-3xl sm:text-4xl lg:text-[2.75rem]"
        }`}
      >
        {title}
      </Heading>
      {intro && (
        <p className="mt-5 max-w-xl text-base leading-relaxed text-bone-dim text-pretty sm:text-lg">
          {intro}
        </p>
      )}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="text-sm font-medium text-accent">{children}</span>;
}
