import type { Product } from "@/types/product";
import { computeUnitPrice } from "@/lib/order-utils";

export { computeUnitPrice };

export async function fetchCatalogProduct(productId: number): Promise<Product | null> {
  if (!Number.isInteger(productId) || productId <= 0) return null;
  const res = await fetch(`https://dummyjson.com/products/${productId}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as Product | null;
  if (!data || typeof data.id !== "number") return null;
  return data;
}
