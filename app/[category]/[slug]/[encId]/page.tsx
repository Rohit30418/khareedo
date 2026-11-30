import { notFound } from "next/navigation";
import AboutProduct from "@/components/Product/AboutProduct";
import type { Product } from "@/types/product";

function decodeProductId(encoded: string): number | null {
  try {
    const decoded = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    if (!/^[1-9]\d*$/.test(decoded)) return null;
    const id = Number(decoded);
    return Number.isSafeInteger(id) ? id : null;
  } catch {
    return null;
  }
}

async function getProduct(id: number): Promise<Product | null> {
  const response = await fetch(`https://dummyjson.com/products/${id}`, {
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Catalogue request failed: ${response.status}`);
  }

  return (await response.json()) as Product;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string; encId: string }>;
}) {
  const { encId } = await params;
  const id = decodeProductId(encId);
  if (id === null) notFound();

  const product = await getProduct(id);
  if (!product) notFound();

  return <AboutProduct key={encId} product={product} />;
}
