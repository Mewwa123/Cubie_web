import type { NextConfig } from "next";

/**
 * The site is fully static, so it builds to plain HTML/CSS/JS in `out/` and
 * can be hosted anywhere — GitHub Pages included (see
 * .github/workflows/deploy.yml).
 *
 * GitHub Pages serves a project site from a sub-path
 * (https://<user>.github.io/<repo>/), so the deploy workflow sets
 * NEXT_PUBLIC_BASE_PATH to "/<repo>". Locally it's empty and the site runs
 * from "/" as usual.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // GitHub Pages serves folders' index.html, so emit /shop/index.html etc.
  trailingSlash: true,
  images: {
    // No image server on a static host: the photos are already sized webp
    // files, so a tiny loader just adds the base path.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
};

export default nextConfig;
