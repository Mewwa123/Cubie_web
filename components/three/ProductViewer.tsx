"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ProceduralShape, ProductModel3D } from "@/lib/products";
import type { MaterialId } from "@/lib/materials";
import { useQuality } from "@/lib/quality";
import { ProductModel } from "./ProductModel";

/**
 * Scene contents for one product: the model, a grounding shadow and the
 * inspection controls.
 *
 * Used by the product page viewer and by the thumbnail studio, which renders
 * the same scene from the same camera — so a product's grid image and its 3D
 * viewer always match.
 */

/** Per-shape scale + vertical offset so every product fills the frame evenly. */
const SHAPE_FIT: Record<ProceduralShape, { scale: number; y: number }> = {
  "voxel-cube": { scale: 1.0, y: 0 },
  "torus-knot": { scale: 1.0, y: 0 },
  gear: { scale: 1.05, y: 0 },
  vase: { scale: 0.78, y: 0.05 },
  lattice: { scale: 0.95, y: 0 },
  planter: { scale: 1.0, y: 0.05 },
  bracket: { scale: 0.95, y: 0.1 },
  icosa: { scale: 0.95, y: 0 },
};

/** Shared with ProductCanvas so the studio renders from the identical camera. */
export const PRODUCT_CAMERA = { position: [3.4, 2.1, 4.0] as [number, number, number], fov: 40 };

export interface ProductViewerProps {
  model: ProductModel3D;
  material: MaterialId;
  color: string;
  /** Slow idle spin; stops the moment the visitor grabs the model. */
  autoRotate?: boolean;
  /** Turn off all input (the thumbnail studio). */
  interactive?: boolean;
}

export default function ProductViewer({
  model,
  material,
  color,
  autoRotate = false,
  interactive = true,
}: ProductViewerProps) {
  const { allowHeavyEffects, tier, reducedMotion } = useQuality();
  const groupRef = useRef<THREE.Group>(null);
  const fit = SHAPE_FIT[model.shape] ?? { scale: 1, y: 0 };

  // Eased by hand rather than OrbitControls' autoRotate, so it ramps in and
  // out instead of snapping on at full speed.
  const spin = useRef(0);
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const target = autoRotate && !reducedMotion ? 0.35 : 0;
    spin.current = THREE.MathUtils.lerp(spin.current, target, Math.min(1, delta * 3));
    groupRef.current.rotation.y += spin.current * delta;
  });

  return (
    <>
      <group ref={groupRef} position={[0, fit.y, 0]}>
        <ProductModel
          shape={model.shape}
          modelPath={model.path}
          color={color}
          material={material}
          scale={fit.scale * 1.05}
        />
      </group>

      {allowHeavyEffects && (
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.5}
          scale={6}
          blur={2.4}
          far={2.6}
          resolution={tier === "high" ? 512 : 256}
          color="#000000"
        />
      )}

      {interactive && (
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          minDistance={2.6}
          maxDistance={8}
          // Keeps the visitor from orbiting under the floor.
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 1.85}
          // One finger rotates, two fingers pinch-zoom.
          touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
          zoomSpeed={0.7}
          rotateSpeed={0.85}
        />
      )}
    </>
  );
}
