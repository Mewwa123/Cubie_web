"use client";

import { useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCanvas } from "@/components/three/dynamic";
import { QualityProvider } from "@/lib/quality";
import { PRODUCTS, getProduct } from "@/lib/products";
import { DEFAULT_COLORWAY } from "@/lib/materials";

/**
 * Renders a product's 3D model at forced `high` quality, non-interactive, then
 * flags `<html data-thumbnail-ready>` once it has actually drawn — which is
 * what scripts/render-thumbnails.mjs waits for before capturing.
 *
 * Only products with a `model` can be rendered; photo-only products already
 * have their images.
 */
export function ThumbnailStudio() {
  const id = useSearchParams().get("id") ?? "";
  const product = getProduct(id);

  const onDrawnChange = useCallback((drawn: boolean) => {
    if (drawn) document.documentElement.dataset.thumbnailReady = "1";
  }, []);

  // With no id, publish the ids of products that have a 3D model, so the
  // render script doesn't have to parse TypeScript to find out what to shoot.
  if (!id) {
    return (
      <pre id="product-ids" className="p-8 text-bone">
        {JSON.stringify(PRODUCTS.filter((p) => p.model).map((p) => p.id))}
      </pre>
    );
  }

  if (!product?.model) {
    return <p className="p-8 text-bone">No 3D model for product id: “{id}”.</p>;
  }

  return (
    <QualityProvider force="high">
      <ProductCanvas
        className="fixed inset-0"
        model={product.model}
        material={product.model.defaultMaterial}
        color={DEFAULT_COLORWAY.hex}
        interactive={false}
        covered
        onDrawnChange={onDrawnChange}
      />
    </QualityProvider>
  );
}
