import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, cardImage, getProduct } from "@/lib/products";
import { ProductDetail } from "@/components/sections/ProductDetail";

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
  const title = product.series ? `${product.name} figure (${product.series})` : product.name;
  return {
    title,
    description: `${product.tagline} — ${product.description.slice(0, 140)}…`,
    // Shop links get shared on WhatsApp constantly; with an image the chat
    // shows a proper preview card instead of a bare URL.
    openGraph: {
      title: `${title} · Cubie`,
      description: product.tagline,
      images: image ? [{ url: image, alt: product.name }] : [],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { productId } = await params;
  const product = getProduct(productId);

  if (!product) notFound();

  return <ProductDetail product={product} />;
}
