"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * A next/link that prefetches on *intent* — pointer over, touch start or
 * keyboard focus — instead of as soon as it scrolls into view.
 *
 * Why: Next's default viewport prefetch on a product grid pulls in every
 * linked product page's JavaScript, and those pages carry the three.js 3D
 * viewer (~830 KB raw). That made a page with no 3D on it download the whole
 * 3D engine just because product cards were visible. With intent prefetch,
 * scrolling the shop costs nothing; the moment someone reaches for a card,
 * that one product page starts loading — usually a few hundred milliseconds
 * before the click lands.
 */
export function IntentLink({
  href,
  onPointerEnter,
  onTouchStart,
  onFocus,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & { href: string }) {
  const router = useRouter();
  const warm = () => router.prefetch(href);

  return (
    <Link
      href={href}
      prefetch={false}
      onPointerEnter={(e) => {
        warm();
        onPointerEnter?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      {...rest}
    />
  );
}
