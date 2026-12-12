import { IntentLink as Link } from "./IntentLink";
import type { ComponentProps, ReactNode } from "react";

/**
 * The site's buttons. Rounded pills, three weights:
 *
 *   primary   — solid brand blue, for the one action that matters on a page
 *   secondary — quiet filled surface, for the alternative
 *   ghost     — text only, for tertiary links
 *
 * Renders a <button> or a next/link depending on whether `href` is passed.
 * The WhatsApp button lives in EnquiryActions.tsx and shares `buttonClasses`.
 */

export type Variant = "primary" | "secondary" | "ghost";
export type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-void hover:bg-accent-hot",
  secondary: "bg-white/[0.06] text-bone hover:bg-white/[0.11]",
  ghost: "text-bone-dim hover:text-bone",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

const BASE =
  "group inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap " +
  "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40";

/** Exported so other button-like elements can match exactly. */
export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${BASE} ${VARIANTS[variant]} ${variant === "ghost" ? "px-0" : SIZES[size]} ${extra}`;
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps & Omit<ComponentProps<"button">, "className" | "children">;
type AnchorProps = CommonProps & { href: string } & Omit<
    ComponentProps<typeof Link>,
    "className" | "children" | "href"
  >;

export function Button({ variant, size, className = "", children, ...rest }: ButtonProps) {
  return (
    <button className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className = "", children, href, ...rest }: AnchorProps) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

/** The small arrow that trails CTA labels; nudges right on hover. */
export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 8h12M9 3l5 5-5 5" />
    </svg>
  );
}
