import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Written to out/robots.txt at build time (static export). Note: on a
// GitHub Pages project site this file sits under /Cubie_web/, where crawlers
// don't look; it takes effect once the site moves to its own domain. Until
// then, submit the sitemap in Google Search Console instead.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
