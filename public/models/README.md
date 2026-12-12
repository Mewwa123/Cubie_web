# Drop real 3D models here

This folder is where `.glb` / `.gltf` files go.

Out of the box the catalogue renders **procedural geometry** — cubes, torus
knots, lathes and gears generated at runtime in
[`components/three/geometry.ts`](../../components/three/geometry.ts) — so the repo
ships with no binary assets and nothing to license.

## Swapping in a real model

1. Put the file here, e.g. `public/models/cubie-totem.glb`.
2. Open [`lib/products.ts`](../../lib/products.ts) and add `modelPath` to that
   product:

   ```ts
   {
     id: "cubie-totem",
     // …
     shape: "voxel-cube",              // kept as the fallback
     modelPath: "/models/cubie-totem.glb",
   }
   ```

That's it. `ProductModel` prefers `modelPath` whenever it is set, re-centres the
model, scales it to fit the shared camera framing, and applies the currently
selected filament material to every mesh in it. If the file is missing or fails
to parse, it silently falls back to the procedural `shape`, so a bad path never
blanks the page.

## What makes a good file here

- **Format:** `.glb` (single binary file) is preferred over `.gltf` + separate
  textures — one request, no path juggling.
- **Size:** aim for under 2 MB. These load on phones.
- **Draco/meshopt compression** is supported by `useGLTF`; compressed files just
  work.
- **Scale and origin don't matter** — the loader normalises both.
- **Materials** are overridden by default so the material swatches keep working.
  To keep a model's authored materials instead, delete the `useLayoutEffect`
  that reassigns `mesh.material` in
  [`components/three/ProductModel.tsx`](../../components/three/ProductModel.tsx).

## Where to find CC0 models

Poly Haven, Khronos glTF Sample Assets, Printables and Thingiverse (filter by
CC0 / public domain) all have models that can be shipped without attribution.
