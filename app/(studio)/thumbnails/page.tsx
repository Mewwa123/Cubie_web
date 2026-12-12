import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThumbnailStudio } from "./ThumbnailStudio";

/**
 * Dev-only render page for product images: /thumbnails?id=<productId>
 *
 * It draws one product's 3D model full-screen on a transparent background,
 * from the same camera as the product page viewer. `npm run thumbnails`
 * screenshots it once per product into public/products/<id>.webp, and those
 * images are what the shop grid shows instead of live 3D.
 *
 * Lives in the (studio) route group so it gets no navbar or footer. It 404s
 * in production builds — it's a tool, not a page.
 */
export const metadata: Metadata = {
  title: "Thumbnail studio",
  robots: { index: false, follow: false },
};

export default function ThumbnailsPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      {/* The screenshot needs real transparency, not the site's dark page. */}
      <style>{"html,body{background:transparent!important}"}</style>
      <Suspense>
        <ThumbnailStudio />
      </Suspense>
    </>
  );
}
