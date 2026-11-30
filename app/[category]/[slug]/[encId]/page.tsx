import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutProduct from "@/components/Product/AboutProduct";
import { decodeProductId, getProduct } from "@/services/catalog.server";

type Props = { params: Promise<{ category: string; slug: string; encId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = decodeProductId((await params).encId);
  const product = id === null ? null : await getProduct(id);
  if (!product) return { title: "Product not found", robots: { index: false } };
  return {
    title: product.title,
    description: product.description,
    openGraph: { title: product.title, description: product.description, images: [product.thumbnail] },
    twitter: { card: "summary_large_image", title: product.title, description: product.description, images: [product.thumbnail] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { encId } = await params;
  const id = decodeProductId(encId);
  if (id === null) notFound();
  const product = await getProduct(id);
  if (!product) notFound();
  return <AboutProduct key={encId} product={product} />;
}
