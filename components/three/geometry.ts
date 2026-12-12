import * as THREE from "three";

/**
 * Procedural geometry for the placeholder catalogue.
 *
 * Everything here is generated at runtime from primitives, so the repo ships
 * with no binary model files and nothing to license. Each builder takes a
 * `detail` multiplier (0.5 on phones → 1 on desktops, from lib/quality.tsx) and
 * scales its segment counts accordingly.
 *
 * All shapes are authored to sit inside roughly a unit-and-a-half cube centred
 * on the origin, so a single camera framing works for every product.
 */

/** Rounds a segment count down but never below a floor. */
function seg(base: number, detail: number, min = 3): number {
  return Math.max(min, Math.round(base * detail));
}

export function torusKnotGeometry(detail: number): THREE.BufferGeometry {
  return new THREE.TorusKnotGeometry(0.72, 0.24, seg(140, detail, 48), seg(16, detail, 6), 3, 4);
}

export function icosaGeometry(detail: number): THREE.BufferGeometry {
  // Detail 0 keeps the twenty flat faces of a real d20; higher tiers get one
  // subdivision so the silhouette reads smoother without losing the facets.
  const g = new THREE.IcosahedronGeometry(1.05, detail >= 1 ? 1 : 0);
  g.computeVertexNormals();
  return g;
}

/**
 * A spur gear built from an extruded 2D profile with trapezoidal teeth and a
 * bored centre. Not a true involute curve, but it reads correctly at the sizes
 * the site displays it.
 */
export function gearGeometry(detail: number, teeth = 18): THREE.BufferGeometry {
  const outerR = 1.05;
  const rootR = 0.82;
  const holeR = 0.26;
  const step = (Math.PI * 2) / teeth;

  const shape = new THREE.Shape();
  const polar = (r: number, a: number) => new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);

  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      polar(rootR, a),
      polar(outerR, a + step * 0.26),
      polar(outerR, a + step * 0.5),
      polar(rootR, a + step * 0.76),
    ];
    pts.forEach((p, idx) => {
      if (i === 0 && idx === 0) shape.moveTo(p.x, p.y);
      else shape.lineTo(p.x, p.y);
    });
  }
  shape.closePath();

  // Bore, plus four lightening holes — the detail that makes it read as a
  // designed part rather than a disc with bumps.
  const bore = new THREE.Path();
  bore.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.13, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: detail >= 1 ? 3 : 1,
    curveSegments: seg(12, detail, 5),
  });
  g.center();
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/**
 * A spiralised vase: a lathe of a hand-tuned profile. `radialSegments` is the
 * knob that matters for performance here.
 */
export function vaseGeometry(detail: number): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = seg(34, detail, 14);

  // Flat foot → belly at roughly a third height → narrow neck → flared lip.
  // The three terms are, in order: the body curve, the neck, and the lip.
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 at base, 1 at rim
    const belly = 0.34 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) * 0.42;
    const neck = -Math.pow(Math.max(0, t - 0.55) / 0.45, 2) * 0.24;
    const lip = t > 0.93 ? (t - 0.93) / 0.07 * 0.11 : 0;
    points.push(new THREE.Vector2(Math.max(0.08, belly + neck + lip), t * 2 - 1));
  }

  // Close the base so the vase reads as a solid object from below.
  points.unshift(new THREE.Vector2(0.001, -1));

  const g = new THREE.LatheGeometry(points, seg(48, detail, 16));
  g.computeVertexNormals();
  return g;
}

/**
 * Faceted planter: a low-segment lathe so the sides read as flat panels, with
 * flat shading applied by the caller.
 */
export function planterGeometry(detail: number): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.95),
    new THREE.Vector2(0.46, -0.95),
    new THREE.Vector2(0.5, -0.86),
    new THREE.Vector2(0.72, -0.1),
    new THREE.Vector2(0.86, 0.62),
    new THREE.Vector2(0.86, 0.78),
    // Wall thickness, so the inside of the pot is visible over the rim.
    new THREE.Vector2(0.78, 0.78),
    new THREE.Vector2(0.66, -0.12),
    new THREE.Vector2(0.4, -0.78),
    new THREE.Vector2(0.0, -0.78),
  ];

  const g = new THREE.LatheGeometry(points, detail >= 1 ? 8 : 6);
  g.computeVertexNormals();
  return g;
}

/**
 * A cubic strut lattice standing in for a gyroid infill sample. Returns the
 * transform list rather than one merged geometry so the caller can render it
 * as a single InstancedMesh.
 */
export interface StrutInstance {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
}

export function latticeStruts(detail: number): StrutInstance[] {
  const n = detail >= 1 ? 3 : 2; // cells per axis
  const size = 1.8;
  const cell = size / n;
  const half = size / 2;
  const struts: StrutInstance[] = [];

  // For each axis, lay a strut along every line of the (n+1) x (n+1) grid.
  const axes: Array<[number, number, number]> = [
    [0, 0, Math.PI / 2], // along X
    [0, 0, 0], // along Y
    [Math.PI / 2, 0, 0], // along Z
  ];

  for (let axis = 0; axis < 3; axis++) {
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        const a = -half + i * cell;
        const b = -half + j * cell;
        const position: [number, number, number] =
          axis === 0 ? [0, a, b] : axis === 1 ? [a, 0, b] : [a, b, 0];
        struts.push({ position, rotation: axes[axis], length: size });
      }
    }
  }

  return struts;
}

/**
 * The mounting bracket, described as a list of boxes. Rendered as separate
 * meshes sharing one material — cheaper than a CSG union and, at this scale,
 * visually identical.
 */
export interface BoxPart {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
}

export function bracketParts(): BoxPart[] {
  return [
    // Vertical plate
    { position: [-0.62, 0, 0], size: [0.16, 1.6, 1.2] },
    // Horizontal plate
    { position: [0, -0.72, 0], size: [1.4, 0.16, 1.2] },
    // 45° gusset, the whole reason this part is stiff
    { position: [-0.22, -0.32, 0], rotation: [0, 0, Math.PI / 4], size: [0.14, 1.0, 0.9] },
  ];
}

/**
 * Voxel layout for the Cubie mascot: a cube with its corners carved back so it
 * reads as a character rather than a box. Returned as unit-cell coordinates
 * centred on the origin.
 */
export function cubieVoxels(size = 4): Array<[number, number, number]> {
  const cells: Array<[number, number, number]> = [];
  const half = (size - 1) / 2;

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      for (let z = 0; z < size; z++) {
        const onX = x === 0 || x === size - 1;
        const onY = y === 0 || y === size - 1;
        const onZ = z === 0 || z === size - 1;

        // Hollow: only keep the shell. Saves ~40% of the voxels for free.
        if (!onX && !onY && !onZ) continue;
        // Knock out the eight corners for the chamfered, friendly silhouette.
        if (onX && onY && onZ) continue;

        cells.push([x - half, y - half, z - half]);
      }
    }
  }

  // Sorted bottom-up so a print animation can reveal them layer by layer.
  return cells.sort((a, b) => a[1] - b[1]);
}

/** A filament spool: two flanges and a hub. Used as the footer accent. */
export function spoolGeometries(detail: number) {
  const radial = seg(40, detail, 14);
  return {
    flange: new THREE.CylinderGeometry(1, 1, 0.08, radial),
    hub: new THREE.CylinderGeometry(0.42, 0.42, 0.52, radial),
    winding: new THREE.CylinderGeometry(0.92, 0.92, 0.46, radial, 1, true),
  };
}

/** A printer nozzle: cone + body, used by the process timeline icons. */
export function nozzleGeometries(detail: number) {
  const radial = seg(24, detail, 8);
  return {
    body: new THREE.CylinderGeometry(0.34, 0.34, 0.5, radial),
    cone: new THREE.CylinderGeometry(0.34, 0.08, 0.42, radial),
    tip: new THREE.CylinderGeometry(0.08, 0.06, 0.1, radial),
  };
}

/** Frees every geometry in a map/array. Call from a cleanup effect. */
export function disposeAll(items: Array<THREE.BufferGeometry | undefined | null>) {
  items.forEach((g) => g?.dispose());
}
