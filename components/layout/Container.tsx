import { createElement, type ElementType, type ReactNode } from "react";

/**
 * Page gutter. Narrow enough on phones that nothing crowds the edge, wide
 * enough on large screens that the asymmetric layouts have room to breathe.
 */
export function Container({
  children,
  className = "",
  as: Tag = "div",
  width = "default",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  width?: "default" | "wide" | "narrow";
}) {
  const max =
    width === "wide" ? "max-w-[110rem]" : width === "narrow" ? "max-w-3xl" : "max-w-[86rem]";

  // createElement rather than <Tag>: with a polymorphic `as`, TS widens the
  // element union until `children` resolves to `never`.
  return createElement(
    Tag,
    { className: `mx-auto w-full ${max} px-5 sm:px-8 lg:px-12 ${className}` },
    children,
  );
}
