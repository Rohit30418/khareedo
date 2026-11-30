import MainBody from "@/components/home/MainBody";
import { LandingMain } from "@/components/home/Landingmain";
import { getCategory } from "@/services/catalog.server";
import type { Product } from "@/types/product";

export const revalidate = 300;
export default async function HomePage() {
  const slugs = ["mobile-accessories", "smartphones", "womens-bags", "mens-watches", "home-decoration", "beauty"];
  const lists = await Promise.all(slugs.map(slug => getCategory(slug).catch(() => null)));
  const collectionImages: Record<string, Product> = {};
  slugs.forEach((slug, index) => { const item = lists[index]?.products[0]; if (item) collectionImages[slug] = item; });
  const products = lists.flatMap(list => list?.products.slice(0, 2) ?? []).sort((a,b) => b.rating-a.rating).slice(0,8);
  const hero = lists[0]?.products.slice(0,5) ?? [];
  return <LandingMain products={hero}><MainBody products={products} collectionImages={collectionImages} /></LandingMain>;
}
