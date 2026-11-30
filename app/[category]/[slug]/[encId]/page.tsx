import { Suspense } from "react";
import Relateditem from "@/components/Product/Relateditem";
import Cardloader from "@/components/Product/Cardloader";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutProduct from "@/components/Product/AboutProduct";
import { decodeProductId, getProduct, getCategory } from "@/services/catalog.server";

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

async function RelatedProducts({ category, id }: { category: string; id: number }) {
  try {
    const data = await getCategory(category);
    const products = (data?.products ?? []).filter(item => item.id !== id);
    return products.length ? <Relateditem products={products} /> : <p>No similar products found.</p>;
  } catch {
    return <p>Similar products are temporarily unavailable.</p>;
  }
}

export default async function ProductPage({ params }: Props) {
  const { encId } = await params;
  const id = decodeProductId(encId);
  if (id === null) notFound();
  const product = await getProduct(id);
  if (!product) notFound();
  return <AboutProduct key={encId} product={product}>
    <Suspense fallback={<div className="grid gap-5 grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading similar products">{Array.from({ length: 6 }, (_, index) => <Cardloader key={index} />)}</div>}>
      <RelatedProducts category={product.category} id={product.id} />
    </Suspense>
  </AboutProduct>;
}
