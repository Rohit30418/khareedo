import MainBody from "@/components/home/MainBody";
import { LandingMain } from "@/components/home/Landingmain";
import { getCategory } from "@/services/catalog.server";
import type { Product } from "@/types/product";

export const revalidate = 300;
export default async function HomePage() {
  const slugs = ["mobile-accessories", "smartphones", "home-decoration", "beauty"];
  const lists = await Promise.all(slugs.map(slug => getCategory(slug)));
  const products = lists[0]?.products.slice(0, 8) ?? [];
  const collectionImages: Record<string, Product> = {};
  slugs.slice(1).forEach((slug, i) => { const item = lists[i + 1]?.products[0]; if (item) collectionImages[slug] = item; });
  return <LandingMain products={products}><MainBody products={products} collectionImages={collectionImages} /></LandingMain>;
}
