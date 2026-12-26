"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Grid, useCursor, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useQuality } from "@/lib/quality";
import { LOGO_TEXTURE } from "@/lib/brand";

/**
 * The hero background: a ~4 second cinematic intro for the Cubie logo, played
 * full-bleed behind the hero text.
 *
 *   1. VORTEX   — filament specks swirl in from across the screen while the
 *                 camera pushes in.
 *   2. CONVERGE — the specks pull together into the logo's exact shape and
 *                 colours, centre first, as the logo turns to face you.
 *   3. SLAM     — the solid printed layers fly in from the depths and lock
 *                 into place behind the particle image.
 *   4. IMPACT   — the front face lands: one glow pulse runs around the logo's
 *                 edge, a small camera shake, and the particles dissolve.
 *   5. IDLE     — the badge floats and leans toward the pointer.
 *
 * Hover — "liquid ripple": the logo is made of waves, so the cursor makes it
 * behave like water. Rings spread continuously out from the cursor through the
 * artwork's colours, a glossy highlight follows it like a bulge in the
 * surface, and the silhouette itself wobbles. Touching the logo drops one
 * bigger ring from that point. Click replays the intro; on touch, a tap drops
 * a ripple.
 *
 * Everything is the real logo artwork (public/brand/cubie-mark-1024.webp): the
 * particles are sampled from its pixels, and the badge is a stack of planes
 * alpha-cut to its silhouette. The ripple is injected into the badge's
 * materials with onBeforeCompile; particle motion is a vertex shader. The CPU
 * only updates a few uniforms per frame.
 *
 * Layout: the whole rig is placed from the canvas aspect ratio — right of the
 * text on landscape screens, above it on portrait phones.
 */

// Also preloaded from Hero.tsx, so the download starts with the HTML.
const TEXTURE = LOGO_TEXTURE;

const SIZE = 2.5; // badge width/height, world units
const THICKNESS = 0.28;
const FLOOR_Y = -SIZE / 2 - 0.35;

// ---- Timeline, in seconds from start (or from the last replay) ----
const SWIRL_START = 0.15;
const SWIRL_TIME = 2.6;
const LAYERS_START = SWIRL_START + SWIRL_TIME - 0.2;
const LAYERS_SPREAD = 0.8;
const LAYER_FLIGHT = 0.38;
const IMPACT = LAYERS_START + LAYERS_SPREAD + LAYER_FLIGHT;
const PARTICLE_FADE = 0.7;

/** Starting camera — imported by HeroScene. It pushes in to CAMERA_END. */
export const LOGO_HERO_CAMERA = {
  position: [0, 0.4, 7.6] as [number, number, number],
  fov: 38,
};
const CAMERA_START = new THREE.Vector3(...LOGO_HERO_CAMERA.position);
const CAMERA_END = new THREE.Vector3(0, 0.25, 5.9);
const LOOK_AT = new THREE.Vector3(0, 0, 0);
const VIEW_HEIGHT = 2 * CAMERA_END.z * Math.tan(THREE.MathUtils.degToRad(LOGO_HERO_CAMERA.fov / 2));

export default function LogoHero() {
  const { detail, reducedMotion } = useQuality();
  const layers = detail >= 1 ? 28 : detail >= 0.75 ? 20 : 14;
  const particleCount = detail >= 1 ? 6000 : detail >= 0.75 ? 3500 : 1800;
  const particleSize = detail >= 1 ? 5 : detail >= 0.75 ? 6.5 : 8;

  const map = useTexture(TEXTURE, (tex) => {
    const t = tex as THREE.Texture;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  const { gl } = useThree();
  const get = useThree((s) => s.get);

  const rigRef = useRef<THREE.Group>(null);
  const badgeRef = useRef<THREE.Group>(null);
  const layersRef = useRef<THREE.InstancedMesh>(null);
  const faceRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const gridRef = useRef<THREE.Mesh>(null);

  const startedAt = useRef<number | null>(null);
  const sway = useRef({ x: 0, y: 0 });

  /** Ripple state: cursor position (eased), its target, strength, last drop. */
  const ripple = useRef({
    uv: new THREE.Vector2(0.5, 0.5),
    target: new THREE.Vector2(0.5, 0.5),
    strength: 0,
    /** x, y = where the last ring was dropped (UV); z = when (wall-clock seconds). */
    drop: new THREE.Vector3(0.5, 0.5, -100),
  });

  /* ------------------------- Particles, from the logo ---------------------- */
  const sampled = useMemo(
    () => sampleLogo(map.image as CanvasImageSource, particleCount),
    [map, particleCount],
  );
  useEffect(() => () => sampled.geometry.dispose(), [sampled]);

  const particleMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX,
        fragmentShader: PARTICLE_FRAGMENT,
        uniforms: {
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uFade: { value: 1 },
          uSize: { value: particleSize },
          uMaxSize: { value: 12 },
          uPixelRatio: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    [particleSize],
  );
  useEffect(() => () => particleMaterial.dispose(), [particleMaterial]);

  const edgeGlowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EDGE_GLOW_VERTEX,
        fragmentShader: EDGE_GLOW_FRAGMENT,
        uniforms: {
          uMap: { value: map },
          uOpacity: { value: 0 },
          uSpread: { value: 0.006 },
          uColor: { value: new THREE.Color("#8fb9ff") },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [map],
  );
  useEffect(() => () => edgeGlowMaterial.dispose(), [edgeGlowMaterial]);

  const shadowTexture = useMemo(() => radialTexture("0,0,0"), []);
  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);

  const scratch = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      p: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      c: new THREE.Color(),
    }),
    [],
  );

  // InstancedMesh caches its bounding sphere on first raycast and never
  // recomputes it; ours starts at scale 0, so pin a sphere covering every state.
  useEffect(() => {
    const mesh = layersRef.current;
    if (mesh) mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), SIZE * 1.4);
  }, [layers]);

  /* ------------------------------ Interaction ------------------------------
     Hit-testing is done directly rather than with R3F's pointer events, which
     didn't dispatch for this instanced, per-frame-transformed mesh. A raycast
     of ~28 planes per frame is trivially cheap, and it gives us the UV under
     the cursor — exactly what the ripple needs. Transparent parts of
     the artwork (the hole in the "C") don't count as a hit. */
  const raycaster = useRef(new THREE.Raycaster());
  const pointerInfo = useRef({ inside: false, type: "mouse" });
  const hoveredRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  /** UV of the logo under `ndc`, or null if the pointer isn't on the logo. */
  const logoUvAt = (ndc: THREE.Vector2, camera: THREE.Camera): THREE.Vector2 | null => {
    const mesh = layersRef.current;
    if (!mesh) return null;
    raycaster.current.setFromCamera(ndc, camera);
    const hit = raycaster.current
      .intersectObject(mesh, false)
      .find((h) => h.uv && sampled.alphaAt(h.uv.x, 1 - h.uv.y));
    return hit?.uv ?? null;
  };

  useEffect(() => {
    const el = gl.domElement;
    const onEnter = (e: PointerEvent) => {
      pointerInfo.current.inside = true;
      pointerInfo.current.type = e.pointerType;
    };
    const onLeave = () => {
      pointerInfo.current.inside = false;
    };
    const onDown = (e: PointerEvent) => {
      pointerInfo.current.type = e.pointerType;
    };
    const onClick = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const uv = logoUvAt(ndc, get().camera);
      if (!uv) return;
      const now = wallClock();
      if (pointerInfo.current.type === "mouse") {
        startedAt.current = now; // replay the intro
      } else {
        // Touch has no hover: drop a ripple where it was tapped.
        ripple.current.drop.set(uv.x, uv.y, now);
      }
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("click", onClick);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("click", onClick);
    };
    // logoUvAt only reads refs and `sampled`, which is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, get, sampled]);

  /* ------------------------------- Animation ------------------------------- */
  useFrame((state, delta) => {
    const mesh = layersRef.current;
    const badge = badgeRef.current;
    const rig = rigRef.current;
    const face = faceRef.current;
    if (!mesh || !badge || !rig || !face) return;

    // Wall-clock seconds, not state.clock: R3F stops and *resets* its clock
    // whenever the canvas pauses (frameloop "never" while scrolled away), so
    // timing the intro on it made it replay on scrolling back to the top.
    const now = wallClock();
    // Hold the intro at its first frame while the page loader still covers it.
    if (startedAt.current === null && !pageLoaderShowing()) startedAt.current = now;
    const t = reducedMotion ? 999 : startedAt.current === null ? 0 : now - startedAt.current;

    const sinceImpact = t - IMPACT;
    const pulse = sinceImpact >= 0 ? Math.exp(-sinceImpact * 5) : 0;
    const idle = clamp01(sinceImpact / 0.8);

    /* -- Layout: right of the text on landscape, above it on portrait -- */
    const aspect = state.size.width / state.size.height;
    const viewWidth = VIEW_HEIGHT * aspect;
    if (aspect >= 1) {
      rig.scale.setScalar(Math.min(1, (VIEW_HEIGHT * 0.5) / SIZE));
      rig.position.set(viewWidth * 0.21, 0.05, 0);
    } else {
      rig.scale.setScalar(Math.min((viewWidth * 0.62) / SIZE, (VIEW_HEIGHT * 0.3) / SIZE));
      rig.position.set(0, VIEW_HEIGHT * 0.25, 0);
    }
    // The floor grid and shadow sit under the logo only in the landscape
    // layout. On portrait screens the logo moves up, and the grid, seen edge-on,
    // would just be a stray line through the text.
    const landscape = aspect >= 1;
    if (gridRef.current) gridRef.current.visible = landscape;
    if (shadowRef.current) shadowRef.current.visible = landscape;

    /* -- Liquid ripple: follows a hovering mouse; drops a ring on touch -- */
    const rp = ripple.current;
    const info = pointerInfo.current;
    let onLogo = false;
    if (info.inside && info.type === "mouse" && idle >= 1) {
      const uv = logoUvAt(state.pointer, state.camera);
      if (uv) {
        onLogo = true;
        rp.target.copy(uv);
      }
    }
    if (onLogo !== hoveredRef.current) {
      // Touching down on the logo splashes one bigger ring from that point.
      if (onLogo) rp.drop.set(rp.target.x, rp.target.y, now);
      hoveredRef.current = onLogo;
      setHovered(onLogo);
    }
    // Swells in quickly, settles slowly, like water going still.
    rp.strength = THREE.MathUtils.lerp(
      rp.strength,
      onLogo ? 1 : 0,
      Math.min(1, delta * (onLogo ? 5 : 1.6)),
    );
    // A little lag on position makes the ripples trail the cursor.
    rp.uv.lerp(rp.target, Math.min(1, delta * 8));

    setRipple(face.material as THREE.Material, rp, now);
    setRipple(mesh.material as THREE.Material, rp, now);

    /* -- Particles: the intro vortex -- */
    const points = pointsRef.current;
    if (points) {
      const u = (points.material as THREE.ShaderMaterial).uniforms;
      u.uProgress.value = clamp01((t - SWIRL_START) / SWIRL_TIME);
      u.uTime.value = now;
      u.uFade.value = 1 - clamp01((sinceImpact + 0.15) / PARTICLE_FADE);
      u.uPixelRatio.value = state.gl.getPixelRatio();
      points.visible = u.uFade.value > 0.001;
    }

    /* -- Layers: fly in from behind, then hold -- */
    for (let i = 0; i < layers; i++) {
      const baseZ = -THICKNESS / 2 + (THICKNESS * i) / (layers - 1);
      const launch = LAYERS_START + (i / (layers - 1)) * LAYERS_SPREAD;
      const f = clamp01((t - launch) / LAYER_FLIGHT);
      const e = f * f * f; // accelerating into place reads as a slam

      const z = baseZ - (1 - e) * 6;
      const s = f > 0 ? 1 + (1 - e) * 0.25 : 0;
      const isFace = i === layers - 1;

      let k = isFace ? 1 : 0.42 + (i % 2) * 0.07;
      const landed = t - (launch + LAYER_FLIGHT);
      if (landed >= 0) k += clamp01(1 - landed / 0.3) * 0.22;
      if (isFace) k += pulse * 0.1;

      if (isFace) {
        face.position.z = z;
        face.scale.set(s, s, 1);
        (face.material as THREE.MeshBasicMaterial).color.setScalar(k);
      } else {
        scratch.p.set(0, 0, z);
        scratch.s.set(s, s, 1);
        mesh.setMatrixAt(i, scratch.m.compose(scratch.p, scratch.q, scratch.s));
        mesh.setColorAt(i, scratch.c.setScalar(k));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    /* -- Badge: turns to face you during the slam, then floats -- */
    const turn = easeInOutCubic(clamp01((t - 1.2) / (IMPACT - 1.2 + 0.4)));
    const k3 = Math.min(1, delta * 3);
    sway.current.x = THREE.MathUtils.lerp(sway.current.x, reducedMotion ? 0 : state.pointer.x, k3);
    sway.current.y = THREE.MathUtils.lerp(sway.current.y, reducedMotion ? 0 : state.pointer.y, k3);
    const float = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.07 * idle;

    badge.position.y = float;
    badge.rotation.y = THREE.MathUtils.lerp(-0.85, -0.12, turn) + sway.current.x * 0.3 * idle;
    badge.rotation.x = THREE.MathUtils.lerp(0.18, 0, turn) - sway.current.y * 0.12 * idle;

    /* -- Impact: one edge-glow pulse as the last layer lands -- */
    const glow = glowRef.current;
    if (glow) {
      // Snaps on at the edge, then its radius swells outward as it fades.
      const since = Math.max(0, sinceImpact);
      const g = sinceImpact >= 0 ? clamp01(since / 0.06) * Math.exp(-since * 2.2) : 0;
      glow.visible = g > 0.01;
      const u = (glow.material as THREE.ShaderMaterial).uniforms;
      u.uOpacity.value = g;
      u.uSpread.value = 0.025 + 0.075 * (1 - Math.exp(-since * 3.5));
    }

    const shadow = shadowRef.current;
    if (shadow) {
      (shadow.material as THREE.MeshBasicMaterial).opacity =
        0.45 * clamp01((t - LAYERS_START) / 1) - float * 0.8;
    }

    /* -- Camera: push in through the intro, small shake on impact -- */
    const push = reducedMotion ? 1 : easeInOutCubic(clamp01(t / IMPACT));
    const camera = state.camera;
    camera.position.lerpVectors(CAMERA_START, CAMERA_END, push);
    const shake = 0.035 * pulse;
    camera.position.x += Math.sin(now * 91) * shake;
    camera.position.y += Math.cos(now * 77) * shake;
    camera.lookAt(LOOK_AT);
  });

  return (
    <group ref={rigRef}>
      <group ref={badgeRef}>
        {/* The body: every layer but the front, alpha-cut, one draw call. */}
        <instancedMesh ref={layersRef} args={[undefined, undefined, layers - 1]} frustumCulled={false}>
          <planeGeometry args={[SIZE, SIZE]} />
          <meshBasicMaterial
            map={map}
            alphaTest={0.5}
            side={THREE.DoubleSide}
            toneMapped={false}
            onBeforeCompile={injectRipple}
          />
        </instancedMesh>

        {/* The front face on its own, alpha-*blended*: a cut-out edge can't be
            antialiased and looked jagged on phones. */}
        <mesh ref={faceRef} scale={[0, 0, 1]}>
          <planeGeometry args={[SIZE, SIZE]} />
          <meshBasicMaterial
            map={map}
            transparent
            alphaTest={0.01}
            side={THREE.DoubleSide}
            toneMapped={false}
            onBeforeCompile={injectRipple}
          />
        </mesh>

        <points
          ref={pointsRef}
          geometry={sampled.geometry}
          material={particleMaterial}
          frustumCulled={false}
        />

        {/* Edge glow: traces the logo's own silhouette, just in front of it. */}
        <mesh
          ref={glowRef}
          position={[0, 0, THICKNESS / 2 + 0.01]}
          material={edgeGlowMaterial}
          visible={false}
        >
          <planeGeometry args={[SIZE, SIZE]} />
        </mesh>
      </group>

      <mesh
        ref={shadowRef}
        position={[0, FLOOR_Y + 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[SIZE * 0.95, SIZE * 0.35, 1]}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} opacity={0} />
      </mesh>

      <Grid
        ref={gridRef}
        position={[0, FLOOR_Y, 0]}
        args={[18, 18]}
        cellSize={0.35}
        cellThickness={0.6}
        cellColor="#1c2c4d"
        sectionSize={1.75}
        sectionThickness={1}
        sectionColor="#3d6fc4"
        fadeDistance={13}
        fadeStrength={2}
        infiniteGrid
        followCamera={false}
      />
    </group>
  );
}

/* ========================================================================== */
/* Liquid ripple — injected into the badge's MeshBasicMaterials                */
/* ========================================================================== */

/**
 * Replaces the texture lookup with one through a distorted UV: continuous
 * rings around the cursor, plus one expanding ring from the last "drop". The
 * same offsets shade the colour (crests lighter, troughs darker) and a soft
 * highlight sits under the cursor, so the flat badge reads like a liquid
 * surface. Because alpha comes through the same lookup, the silhouette
 * wobbles too.
 *
 * A plain function (not an arrow) so `this` is the material: the compiled
 * shader's uniforms are stashed on userData for the frame loop to update.
 */
function injectRipple(this: THREE.Material, shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uCursorUv = { value: new THREE.Vector2(0.5, 0.5) };
  shader.uniforms.uHover = { value: 0 };
  shader.uniforms.uTime = { value: 0 };
  shader.uniforms.uDrop = { value: new THREE.Vector3(0.5, 0.5, -100) };
  this.userData.ripple = shader.uniforms;

  shader.fragmentShader = shader.fragmentShader
    .replace(
      "#include <common>",
      `#include <common>
      uniform vec2 uCursorUv;
      uniform float uHover;
      uniform float uTime;
      uniform vec3 uDrop;`,
    )
    .replace(
      "#include <map_fragment>",
      `#ifdef USE_MAP
        vec2 rUv = vMapUv;
        float shade = 0.0;

        // Continuous rings travelling outward from the cursor.
        vec2 d = rUv - uCursorUv;
        float dist = length(d);
        vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
        float fall = exp(-dist * 4.5) * uHover;
        float wave = sin(dist * 42.0 - uTime * 6.0);
        rUv -= dir * wave * 0.02 * fall;
        // Light crests and dark troughs, so the rings read even across the
        // logo's large flat colour areas, not just at colour boundaries.
        shade += wave * 0.2 * fall;

        // Glossy swell right under the cursor.
        shade += exp(-dist * dist * 70.0) * 0.2 * uHover;

        // One bigger ring spreading from the last drop point.
        float age = uTime - uDrop.z;
        if (age >= 0.0 && age < 2.5) {
          vec2 d2 = rUv - uDrop.xy;
          float dist2 = length(d2);
          vec2 dir2 = dist2 > 0.0001 ? d2 / dist2 : vec2(0.0);
          float ring = exp(-pow((dist2 - age * 0.55) * 15.0, 2.0)) * exp(-age * 1.2);
          rUv -= dir2 * ring * 0.045;
          shade += ring * 0.45;
        }

        vec4 sampledDiffuseColor = texture2D(map, rUv);
        diffuseColor *= sampledDiffuseColor;
        diffuseColor.rgb *= 1.0 + shade;
      #endif`,
    );
}

/** Pushes the ripple state into a material patched above. */
function setRipple(
  material: THREE.Material,
  rp: { uv: THREE.Vector2; strength: number; drop: THREE.Vector3 },
  time: number,
) {
  const u = material.userData.ripple as Record<string, THREE.IUniform> | undefined;
  if (!u) return; // not compiled yet
  (u.uCursorUv.value as THREE.Vector2).copy(rp.uv);
  u.uHover.value = rp.strength;
  u.uTime.value = time;
  (u.uDrop.value as THREE.Vector3).copy(rp.drop);
}

/* ========================================================================== */
/* Particles                                                                   */
/* ========================================================================== */

/**
 * Samples the logo's opaque pixels into particle attributes, and returns an
 * alpha lookup so hover ignores the transparent parts of the badge.
 */
function sampleLogo(image: CanvasImageSource, count: number) {
  const RES = 180;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = RES;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, RES, RES);
  const data = ctx.getImageData(0, 0, RES, RES).data;

  const opaque: number[] = [];
  for (let i = 0; i < RES * RES; i++) if (data[i * 4 + 3] > 140) opaque.push(i);

  // Seeded, so the vortex is identical every visit (and render stays pure).
  const rand = mulberry32(7);
  const target = new Float32Array(count * 3);
  const start = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const seed = new Float32Array(count);

  for (let n = 0; n < count; n++) {
    const px = opaque[Math.floor(rand() * opaque.length)];
    const u = ((px % RES) + rand()) / RES;
    const v = (Math.floor(px / RES) + rand()) / RES;
    const x = (u - 0.5) * SIZE;
    const y = (0.5 - v) * SIZE;

    target.set([x, y, THICKNESS / 2 + 0.02 + rand() * 0.03], n * 3);
    color.set([data[px * 4] / 255, data[px * 4 + 1] / 255, data[px * 4 + 2] / 255], n * 3);

    // A wide, flat vortex, kept well behind the camera so no particle passes
    // close to the lens and blows up into a blurry blob.
    const angle = rand() * Math.PI * 2;
    const radius = 3.5 + rand() * 5.5;
    start.set(
      [Math.cos(angle) * radius, (rand() - 0.5) * 5, Math.sin(angle) * radius * 0.35 - 1.5],
      n * 3,
    );

    const fromCentre = Math.hypot(x, y) / (SIZE * 0.7);
    delay[n] = Math.min(0.5, fromCentre * 0.32 + rand() * 0.18);
    seed[n] = rand();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(target, 3));
  geometry.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  geometry.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

  /** u, v in 0..1 with v=0 at the top of the image. */
  const alphaAt = (u: number, v: number) => {
    const x = Math.min(RES - 1, Math.max(0, Math.floor(u * RES)));
    const y = Math.min(RES - 1, Math.max(0, Math.floor(v * RES)));
    return data[(y * RES + x) * 4 + 3] > 140;
  };

  return { geometry, alphaAt };
}

const PARTICLE_VERTEX = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uMaxSize;
  uniform float uPixelRatio;
  attribute vec3 aStart;
  attribute vec3 aColor;
  attribute float aDelay;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float p = clamp((uProgress - aDelay) / 0.5, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - p, 3.0);

    // Intro: spiral in from the vortex; the spin unwinds as it lands.
    float angle = (1.0 - e) * (6.0 + aSeed * 4.0) + uTime * 0.6 * (1.0 - e);
    float c = cos(angle);
    float s = sin(angle);
    vec3 swirl = vec3(aStart.x * c - aStart.z * s, aStart.y, aStart.x * s + aStart.z * c);
    vec3 pos = mix(swirl, position, e);

    pos.z += sin(uTime * 3.0 + aSeed * 30.0) * 0.012 * e;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(uSize * mix(1.4, 1.0, e) * (6.0 / -mv.z), uMaxSize) * uPixelRatio;

    vColor = mix(vec3(0.62, 0.77, 1.0), aColor, e);
    vAlpha = mix(0.4, 0.95, e);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.3, d);
    gl_FragColor = vec4(vColor, a * vAlpha * uFade);
  }
`;

/* ========================================================================== */
/* Helpers                                                                     */
/* ========================================================================== */

/* Edge glow: a thin bright line along the silhouette plus a soft glow
   radiating outward from it, both found from the logo's alpha. */
const EDGE_GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EDGE_GLOW_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uSpread;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float a = texture2D(uMap, vUv).a;
    float near = 0.0;
    float halo = 0.0;
    for (int i = 0; i < 12; i++) {
      float ang = float(i) * 0.5235988;
      vec2 dir = vec2(cos(ang), sin(ang));
      near += texture2D(uMap, vUv + dir * 0.004).a;
      // Three rings out to uSpread; nearer rings weigh more, so the glow is
      // brightest at the edge and falls off smoothly outward.
      halo += texture2D(uMap, vUv + dir * uSpread * 0.33).a * 0.5;
      halo += texture2D(uMap, vUv + dir * uSpread * 0.66).a * 0.3;
      halo += texture2D(uMap, vUv + dir * uSpread).a * 0.2;
    }
    near /= 12.0;
    halo /= 12.0;
    // Inside edge: opaque here but not all around (a crisp line).
    float rim = a * (1.0 - near);
    // Outside the silhouette only: the glow radiating off the edge.
    halo *= 1.0 - a;
    float glow = clamp(rim * 1.5 + halo * 1.6, 0.0, 1.0) * uOpacity;
    if (glow < 0.002) discard;
    gl_FragColor = vec4(uColor, glow);
  }
`;


function radialTexture(rgb: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},0.9)`);
  g.addColorStop(0.5, `rgba(${rgb},0.35)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** True while the full-screen Cubie loader (components/layout/PageLoader) is up. */
function pageLoaderShowing() {
  const cl = document.documentElement.classList;
  return (
    !!document.getElementById("cubie-loader") && !cl.contains("loader-out") && !cl.contains("loader-done")
  );
}

/** Seconds on the browser's clock — keeps running while the canvas is paused. */
function wallClock() {
  return performance.now() / 1000;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
