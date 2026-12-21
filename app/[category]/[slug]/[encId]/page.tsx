import { Suspense } from "react";
import Relateditem from "@/components/Product/Relateditem";
import { ProductGridSkeleton } from "@/components/ui/StorefrontSkeleton";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutProduct from "@/components/Product/AboutProduct";
import { decodeProductId, getProduct, getCategory } from "@/services/catalog.server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
  let products: NonNullable<Awaited<ReturnType<typeof getCategory>>>["products"] = [];
  let loadFailed = false;
  try {
    const data = await getCategory(category);
    products = (data?.products ?? []).filter(item => item.id !== id);
  } catch {
    loadFailed = true;
  }
  if (loadFailed) {
    return <p>Similar products are temporarily unavailable.</p>;
  }
  return products.length ? <Relateditem products={products} /> : <p>No similar products found.</p>;
}

export default async function ProductPage({ params }: Props) {
  const { encId } = await params;
  const id = decodeProductId(encId);
  if (id === null) notFound();
  const product = await getProduct(id);
  if (!product) notFound();

  const user = await getCurrentUser();
  let initialCartQty: number | null = null;
  if (user) {
    const existingItem = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: user.id, productId: product.id } },
      select: { quantity: true },
    });
    initialCartQty = existingItem?.quantity ?? 0;
  }

  return <AboutProduct key={encId} product={product} initialCartQty={initialCartQty}>
    <Suspense fallback={<ProductGridSkeleton count={6} label="Loading similar products" className="grid gap-5 grid-cols-2 lg:grid-cols-3" />}>
      <RelatedProducts category={product.category} id={product.id} />
    </Suspense>
  </AboutProduct>;
}
