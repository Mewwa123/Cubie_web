"use client";

import dynamic from "next/dynamic";
import { SceneSkeleton } from "./Loader";

/**
 * Every Three.js entry point on the site, wrapped in `next/dynamic` with
 * `ssr: false`.
 *
 *  - three.js touches `window`/`document` at import time in places, so it must
 *    never be evaluated during server rendering.
 *  - Each scene lands in its own client chunk, and a page that doesn't use a
 *    scene never downloads it — the shop grid ships no three.js at all.
 *  - `ssr: false` is only legal inside a Client Component, hence "use client".
 *
 * There are only three live scenes on the whole site: the home hero, the
 * product viewer and the workshop printer on About. Import from this file,
 * never from the scene modules directly.
 */

const loading = (label: string) =>
  function SceneLoading() {
    return (
      <div className="absolute inset-0">
        <SceneSkeleton label={label} />
      </div>
    );
  };

/** No loading UI: it's a background, and the hero text is the content. */
export const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => null,
});

/** No loading UI: the product page shows the product image until it's ready. */
export const ProductCanvas = dynamic(() => import("./ProductCanvas"), {
  ssr: false,
  loading: () => null,
});

export const WorkshopScene = dynamic(() => import("./WorkshopScene"), {
  ssr: false,
  loading: loading("Opening the workshop"),
});
