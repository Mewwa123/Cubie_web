"use client";

import type { ReactNode } from "react";
import Scene from "./Scene";
import ProductViewer, { PRODUCT_CAMERA, type ProductViewerProps } from "./ProductViewer";
import { ModelPoster } from "@/components/ui/ModelPoster";

/**
 * A product in a canvas — the product page's interactive viewer.
 *
 * The viewer claims every touch gesture (one finger rotates, two pinch-zoom):
 * it's a dedicated inspection area with page scrolling available all around it.
 */
export interface ProductCanvasProps extends ProductViewerProps {
  className?: string;
  /** See Scene's `onDrawnChange`: lets the page fade its product image out. */
  onDrawnChange?: (drawn: boolean) => void;
  /**
   * When the page is already showing the product image over the viewer, pass
   * `covered` so this draws no loading bar or fallback poster underneath it.
   */
  covered?: boolean;
  /** Override the fallback shown when 3D is unavailable. */
  poster?: ReactNode;
}

export default function ProductCanvas({
  className,
  onDrawnChange,
  covered = false,
  poster,
  ...viewerProps
}: ProductCanvasProps) {
  const { model, color } = viewerProps;

  return (
    <Scene
      className={className}
      camera={PRODUCT_CAMERA}
      touchAction="none"
      loadingLabel="Loading model"
      onDrawnChange={onDrawnChange}
      showLoader={!covered}
      poster={covered ? null : (poster ?? <ModelPoster shape={model.shape} color={color} />)}
      canvasProps={{ shadows: true }}
    >
      <ProductViewer {...viewerProps} />
    </Scene>
  );
}
