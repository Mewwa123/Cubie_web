"use client";

import { Component, Suspense, useEffect, useLayoutEffect, useMemo, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Instance, Instances, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ProceduralShape } from "@/lib/products";
import { MATERIALS_BY_ID, type MaterialId } from "@/lib/materials";
import { useQuality } from "@/lib/quality";
import {
  bracketParts,
  cubieVoxels,
  gearGeometry,
  icosaGeometry,
  latticeStruts,
  planterGeometry,
  torusKnotGeometry,
  vaseGeometry,
} from "./geometry";

/**
 * Renders one product inside a scene.
 *
 * Two paths:
 *  - `modelPath` set  → loads that .glb/.gltf from /public/models, re-centres
 *                       it, normalises its scale, and overrides its materials
 *                       with the currently-selected filament.
 *  - `modelPath` unset → builds a procedural stand-in from the `shape` field.
 *
 * If a .glb fails to load for any reason the error boundary quietly swaps back
 * to the procedural shape, so a missing or broken file never blanks the page.
 */

export interface ProductModelProps {
  shape: ProceduralShape;
  modelPath?: string;
  /** Hex colour from the selected colourway. */
  color: string;
  material: MaterialId;
  /** Overall scale, used to fit different shapes into the same framing. */
  scale?: number;
}

export function ProductModel({ shape, modelPath, color, material, scale = 1 }: ProductModelProps) {
  // Faceted shapes need flat shading, and that has to be decided when the
  // material is built rather than patched onto it afterwards.
  const flatShaded = shape === "planter" || shape === "icosa";
  const mat = useProductMaterial(material, color, flatShaded);
  const fallback = <ProceduralModel shape={shape} material={mat} scale={scale} />;

  if (!modelPath) return fallback;

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={null}>
        <GLBModel path={modelPath} material={mat} scale={scale} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

/* -------------------------------------------------------------------------- */
/* Material                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Builds a MeshPhysicalMaterial from the selected filament.
 *
 * The material is rebuilt only when the *filament* changes — one swatch click,
 * one rebuild. Colour is deliberately not a dependency: it is eased toward the
 * new swatch in useFrame instead, so picking a colour is a smooth cross-fade
 * rather than a hard cut, and costs no shader work at all.
 *
 * Transmission and clearcoat are the expensive parameters, so they are only
 * switched on where the quality tier can afford them.
 */
export function useProductMaterial(
  materialId: MaterialId,
  color: string,
  flatShading = false,
): THREE.MeshPhysicalMaterial {
  const spec = MATERIALS_BY_ID[materialId] ?? MATERIALS_BY_ID.pla;
  const { allowHeavyEffects } = useQuality();

  // `color` is read on creation but intentionally left out of the deps — see
  // the useFrame lerp below.
  const initialColor = useMemo(() => new THREE.Color(color), [color]);

  const mat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: initialColor.clone(),
      emissive: initialColor.clone(),
      emissiveIntensity: spec.pbr.emissiveIntensity,
      roughness: spec.pbr.roughness,
      metalness: spec.pbr.metalness,
      sheen: spec.pbr.sheen,
      clearcoat: allowHeavyEffects ? spec.pbr.clearcoat : spec.pbr.clearcoat * 0.4,
      clearcoatRoughness: spec.pbr.clearcoatRoughness,
      transmission: allowHeavyEffects ? spec.pbr.transmission : 0,
      thickness: spec.pbr.transmission > 0 ? 0.6 : 0,
      flatShading,
      // Vases and planters are open shells, so both faces need shading.
      side: THREE.DoubleSide,
    });
    // initialColor is only the starting value; excluding it keeps a colour
    // change from rebuilding the material.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, allowHeavyEffects, flatShading]);

  // Ease the base colour toward the new swatch over ~0.25s.
  const target = useMemo(() => new THREE.Color(color), [color]);
  useFrame((_, delta) => {
    const t = Math.min(1, delta * 8);
    mat.color.lerp(target, t);
    mat.emissive.lerp(target, t);
  });

  useEffect(() => () => mat.dispose(), [mat]);

  return mat;
}

/* -------------------------------------------------------------------------- */
/* Real .glb path                                                              */
/* -------------------------------------------------------------------------- */

function GLBModel({
  path,
  material,
  scale,
}: {
  path: string;
  material: THREE.Material;
  scale: number;
}) {
  const { scene } = useGLTF(path);

  // Clone so two cards showing the same model don't fight over one object3D,
  // then normalise: centre on origin and fit inside a ~2 unit box.
  const object = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const fit = 2 / maxAxis;

    clone.position.sub(center.multiplyScalar(fit));
    clone.scale.setScalar(fit);
    return clone;
  }, [scene]);

  // Override every mesh material so the swatches still drive a real model.
  // Delete this effect if you'd rather keep the model's authored materials.
  useLayoutEffect(() => {
    object.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.material = material;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [object, material]);

  return <primitive object={object} scale={scale} />;
}

/* -------------------------------------------------------------------------- */
/* Procedural path                                                             */
/* -------------------------------------------------------------------------- */

function ProceduralModel({
  shape,
  material,
  scale,
}: {
  shape: ProceduralShape;
  material: THREE.MeshPhysicalMaterial;
  scale: number;
}) {
  const { detail } = useQuality();

  // One geometry per (shape, detail) pair, disposed when either changes.
  const geometry = useMemo(() => {
    switch (shape) {
      case "torus-knot":
        return torusKnotGeometry(detail);
      case "gear":
        return gearGeometry(detail);
      case "vase":
        return vaseGeometry(detail);
      case "planter":
        return planterGeometry(detail);
      case "icosa":
        return icosaGeometry(detail);
      default:
        return null;
    }
  }, [shape, detail]);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  if (shape === "voxel-cube") return <VoxelCube material={material} scale={scale} />;
  if (shape === "lattice") return <Lattice material={material} scale={scale} />;
  if (shape === "bracket") return <Bracket material={material} scale={scale} />;

  return <mesh geometry={geometry!} material={material} scale={scale} castShadow receiveShadow />;
}

/** The mascot: a hollow, corner-chamfered cube of voxels drawn in one call. */
function VoxelCube({ material, scale }: { material: THREE.Material; scale: number }) {
  const { detail } = useQuality();
  const size = detail >= 1 ? 4 : 3;
  const voxels = useMemo(() => cubieVoxels(size), [size]);
  const cell = 1.7 / size;

  return (
    <group scale={scale}>
      <Instances geometry={VOXEL_GEOMETRY} material={material} limit={voxels.length} castShadow>
        {voxels.map(([x, y, z], i) => (
          <Instance key={i} position={[x * cell, y * cell, z * cell]} scale={cell * 0.92} />
        ))}
      </Instances>
    </group>
  );
}

/** Cubic strut lattice, also instanced. */
function Lattice({ material, scale }: { material: THREE.Material; scale: number }) {
  const { detail } = useQuality();
  const struts = useMemo(() => latticeStruts(detail), [detail]);

  const strutGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.045, 0.045, 1, detail >= 1 ? 8 : 5),
    [detail],
  );
  useEffect(() => () => strutGeometry.dispose(), [strutGeometry]);

  return (
    <group scale={scale}>
      <Instances geometry={strutGeometry} material={material} limit={struts.length}>
        {struts.map((s, i) => (
          <Instance key={i} position={s.position} rotation={s.rotation} scale={[1, s.length, 1]} />
        ))}
      </Instances>
    </group>
  );
}

/** L-bracket assembled from three boxes sharing one material. */
function Bracket({ material, scale }: { material: THREE.Material; scale: number }) {
  const parts = useMemo(() => bracketParts(), []);
  return (
    <group scale={scale}>
      {parts.map((p, i) => (
        <mesh
          key={i}
          position={p.position}
          rotation={p.rotation ?? [0, 0, 0]}
          material={material}
          castShadow
          receiveShadow
        >
          <boxGeometry args={p.size} />
        </mesh>
      ))}
    </group>
  );
}

/** Shared unit cube — every voxel in the site instances this one geometry. */
const VOXEL_GEOMETRY = new THREE.BoxGeometry(1, 1, 1);

/* -------------------------------------------------------------------------- */

/** Swaps to the procedural shape if a .glb throws while loading. */
class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[Cubie] model failed to load, using procedural stand-in:", error.message);
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
