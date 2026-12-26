import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, cardImage, getProduct } from "@/lib/products";
import { ProductDetail } from "@/components/sections/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

interface PageProps {
  params: Promise<{ productId: string }>;
}

/** Pre-render every product at build time — the catalogue is static data. */
export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ productId: product.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { productId } = await params;
  const product = getProduct(productId);

  if (!product) return { title: "Not found" };

  const image = cardImage(product);
  // e.g. "Roronoa Zoro figure (One Piece)" — how people search for these.
  const title = product.series
    ? `${product.name} 3D printed figure (${product.series})`
    : `${product.name} 3D print`;
  // Shop links get shared on WhatsApp constantly; with an image the chat
  // shows a proper preview card instead of a bare URL.
  return pageMetadata({
    title,
    description: `${product.tagline}. ${product.description.slice(0, 110).trim()}… Printed to order in Sri Lanka, plain or hand-painted.`,
    path: `/shop/${product.id}/`,
    image,
    imageAlt: product.name,
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { productId } = await params;
  const product = getProduct(productId);

  if (!product) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop/" },
          { name: product.name, path: `/shop/${product.id}/` },
        ])}
      />
      <ProductDetail product={product} />
    </>
  );
}
