import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Written to out/robots.txt at build time (static export), served at
// https://cubie.lk/robots.txt.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
