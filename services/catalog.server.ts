import { cache } from "react";
import type { Product, ProductList } from "@/types/product";

const API = "https://dummyjson.com";
export function decodeProductId(encoded: string): number | null {
  try {
    const decoded = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    if (!/^[1-9]\d*$/.test(decoded)) return null;
    const id = Number(decoded);
    return Number.isSafeInteger(id) ? id : null;
  } catch { return null; }
}

// React cache deduplicates reads within a server render; no-store keeps prices fresh.
export const getProduct = cache(async (id: number): Promise<Product | null> => {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const res = await fetch(`${API}/products/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Catalogue request failed: ${res.status}`);
  return (await res.json()) as Product;
});

// Public category data can be reused and revalidated every five minutes.
export const getCategory = cache(async (category: string): Promise<ProductList | null> => {
  if (!/^[a-z0-9-]+$/.test(category)) return null;
  const res = await fetch(`${API}/products/category/${encodeURIComponent(category)}?limit=0`, {
    next: { revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Catalogue request failed: ${res.status}`);
  return (await res.json()) as ProductList;
});

export async function searchProducts(query: string): Promise<ProductList> {
  const params = new URLSearchParams({ q: query, limit: "0" });
  const res = await fetch(`${API}/products/search?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Search request failed: ${res.status}`);
  return (await res.json()) as ProductList;
}
