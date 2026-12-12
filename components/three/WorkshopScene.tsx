"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import Scene from "./Scene";
import { useQuality } from "@/lib/quality";

/**
 * A stylised cartesian printer for the About page — the shop's own machine,
 * mid-job. The gantry sweeps in X, the head tracks it, the bed moves in Y, and
 * the part on the plate grows over the cycle.
 *
 * Everything is built from primitives; there is no model file to load.
 */
export default function WorkshopScene({ className }: { className?: string }) {
  return (
    <Scene
      className={className}
      camera={{ position: [5.6, 3.6, 6.6], fov: 38 }}
      loadingLabel="Opening the shop"
      poster={<WorkshopPoster />}
      canvasProps={{ shadows: true }}
    >
      <Printer />
      <Grid
        position={[0, -1.6, 0]}
        args={[16, 16]}
        cellSize={0.4}
        cellThickness={0.5}
        cellColor="#1c2c4d"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#5f9cff"
        fadeDistance={18}
        fadeStrength={1.6}
        infiniteGrid
      />
      <OrbitControls
        makeDefault
        enableDamping
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.6}
        maxPolarAngle={Math.PI / 2.1}
        // Let visitors look around the machine but not lose it off-screen.
        minAzimuthAngle={-Math.PI / 3}
        maxAzimuthAngle={Math.PI / 3}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.ROTATE }}
        rotateSpeed={0.6}
      />
    </Scene>
  );
}

// Light enough that the extrusions still catch the key light against a very
// dark page — a realistic anodised black disappears entirely here.
const FRAME_COLOR = "#2a3a5c";
const RAIL_COLOR = "#7488ad";

function Printer() {
  const gantryRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const bedRef = useRef<THREE.Group>(null);
  const partRef = useRef<THREE.Mesh>(null);
  const rootRef = useRef<THREE.Group>(null);

  const { reducedMotion, allowHeavyEffects, detail } = useQuality();

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (!reducedMotion) {
      // Z axis: the gantry climbs as the part gets taller.
      const jobProgress = (t * 0.06) % 1;
      const partHeight = 0.12 + jobProgress * 1.15;

      if (gantryRef.current) gantryRef.current.position.y = -1.05 + partHeight + 0.42;
      // X axis: fast side-to-side, the sound of a printer made visible.
      if (headRef.current) headRef.current.position.x = Math.sin(t * 2.4) * 0.72;
      // Y axis: bed shuttles front to back.
      if (bedRef.current) bedRef.current.position.z = Math.sin(t * 1.7) * 0.32;

      if (partRef.current) {
        partRef.current.scale.y = partHeight;
        partRef.current.position.y = -1.05 + partHeight / 2;
      }
    }

    // Slow idle drift so the machine never looks frozen, even at rest.
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        Math.sin(t * 0.15) * 0.08,
        Math.min(1, delta * 2),
      );
    }
  });

  const radial = detail >= 1 ? 20 : 8;

  return (
    <group ref={rootRef} position={[0, 0.2, 0]}>
      {/* Base */}
      <mesh position={[0, -1.32, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.6, 0.42, 2.2]} />
        <meshStandardMaterial color={FRAME_COLOR} roughness={0.65} metalness={0.35} />
      </mesh>

      {/* Cool rim light so the frame reads as edges rather than a silhouette */}
      <pointLight position={[-3, 2.4, 2.6]} intensity={26} distance={12} decay={2} color="#9dc3ff" />
      <directionalLight position={[2.5, 4, 2]} intensity={1.1} color="#f2f6ff" />

      {/* Uprights */}
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 0.2, -0.85]} castShadow>
          <boxGeometry args={[0.16, 2.65, 0.16]} />
          <meshStandardMaterial color={FRAME_COLOR} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}

      {/* Top crossbar */}
      <mesh position={[0, 1.5, -0.85]} castShadow>
        <boxGeometry args={[2.46, 0.14, 0.14]} />
        <meshStandardMaterial color={FRAME_COLOR} roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Gantry: the X rail plus the print head riding it */}
      <group ref={gantryRef} position={[0, -0.4, -0.85]}>
        <mesh castShadow>
          <boxGeometry args={[2.3, 0.1, 0.1]} />
          <meshStandardMaterial color={RAIL_COLOR} roughness={0.3} metalness={0.8} />
        </mesh>

        <group ref={headRef} position={[0, 0, 0.55]}>
          {/* Carriage */}
          <mesh position={[0, 0, -0.4]} castShadow>
            <boxGeometry args={[0.34, 0.3, 0.22]} />
            <meshStandardMaterial color="#3c4f75" roughness={0.4} metalness={0.7} />
          </mesh>
          {/* Fan shroud */}
          <mesh position={[0, -0.02, -0.16]} castShadow>
            <boxGeometry args={[0.4, 0.36, 0.3]} />
            <meshStandardMaterial color="#22304f" roughness={0.6} />
          </mesh>
          {/* Hot end */}
          <mesh position={[0, -0.26, -0.1]}>
            <cylinderGeometry args={[0.09, 0.03, 0.22, radial]} />
            <meshStandardMaterial color="#b8c4d6" metalness={0.95} roughness={0.25} />
          </mesh>
          <pointLight position={[0, -0.34, -0.1]} intensity={3} distance={1.6} color="#5f9cff" />
        </group>
      </group>

      {/* Heated bed, and the part growing on it */}
      <group ref={bedRef} position={[0, 0, 0]}>
        <mesh position={[0, -1.09, 0]} receiveShadow>
          <boxGeometry args={[1.9, 0.08, 1.6]} />
          <meshStandardMaterial color="#0d1730" roughness={0.85} metalness={0.2} />
        </mesh>
        <mesh ref={partRef} position={[0, -1.05, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.34, 1, radial]} />
          <meshStandardMaterial color="#eaf1ff" roughness={0.6} />
        </mesh>
      </group>

      {/* Filament spool sitting on the top bar */}
      <group position={[0.7, 1.82, -0.85]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.16, radial]} />
          <meshStandardMaterial
            color="#5f9cff"
            roughness={0.4}
            emissive="#5f9cff"
            emissiveIntensity={0.15}
          />
        </mesh>
        {/* Hub, so it reads as a spool rather than a disc */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.2, radial]} />
          <meshStandardMaterial color="#0f1c35" roughness={0.8} />
        </mesh>
      </group>

      {allowHeavyEffects && (
        <ContactShadows position={[0, -1.55, 0]} opacity={0.6} scale={9} blur={2.8} far={4} />
      )}
    </group>
  );
}

function WorkshopPoster() {
  return (
    <div className="bedgrid absolute inset-0 flex items-center justify-center rounded-[inherit] bg-graphite/70">
      <div className="relative h-40 w-40">
        <div className="absolute inset-x-0 top-0 h-1.5 rounded bg-steel" />
        <div className="absolute inset-y-0 left-0 w-1.5 rounded bg-steel" />
        <div className="absolute inset-y-0 right-0 w-1.5 rounded bg-steel" />
        <div className="absolute inset-x-4 bottom-6 h-1.5 rounded bg-steel" />
        <div className="absolute bottom-8 left-1/2 h-14 w-10 -translate-x-1/2 rounded-sm bg-linear-to-t from-bone/70 to-bone/20" />
        <div className="absolute top-10 left-1/2 h-4 w-8 -translate-x-1/2 rounded-sm bg-accent shadow-[0_0_24px_rgba(95,156,255,0.6)]" />
      </div>
    </div>
  );
}
