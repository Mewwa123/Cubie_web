import type { Metadata } from "next";
import { SHOP } from "./shop";

/**
 * Search-engine helpers: absolute URLs and schema.org structured data.
 * Everything is built from SHOP, so changing the site address or contact
 * details there updates what Google sees too.
 */

/** Absolute URL for a site path, e.g. "/shop/" -> https://…/Cubie_web/shop/ */
export function absoluteUrl(path = "/"): string {
  return `${SHOP.siteUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SEO_DESCRIPTION =
  "Cubie is a 3D printing shop in Sri Lanka. We print figures and collectibles, custom parts such as vehicle parts, and university project accessories to order, with hand-painting available. Order on WhatsApp.";

/** Who Cubie is: shown by Google in knowledge panels and rich results. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: SHOP.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/cubie-logo.png"),
    image: absoluteUrl("/og.jpg"),
    description: SEO_DESCRIPTION,
    email: SHOP.email,
    telephone: SHOP.phoneE164,
    sameAs: [SHOP.instagramUrl],
    areaServed: { "@type": "Country", name: "Sri Lanka" },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: SHOP.phoneE164,
      email: SHOP.email,
      areaServed: "LK",
      availableLanguage: ["en"],
    },
    knowsAbout: [
      "3D printing",
      "Custom 3D printed parts",
      "3D printed vehicle parts",
      "University project prototyping",
      "Hand-painted figures",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SHOP.name,
    url: absoluteUrl("/"),
    publisher: { "@id": absoluteUrl("/#organization") },
    inLanguage: "en",
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Per-page metadata with a canonical link and full share-card data.
 * Next replaces (not merges) a parent's openGraph, so every page sets its
 * own image, falling back to the site's share image.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const images = image
    ? [{ url: image, alt: imageAlt ?? title }]
    : [{ url: "/og.jpg", width: 1200, height: 630, alt: "Cubie: 3D printing in Sri Lanka" }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Cubie",
      locale: "en_LK",
      title: `${title} · Cubie`,
      description,
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Cubie`,
      description,
      images: images.map((i) => i.url),
    },
  };
}
