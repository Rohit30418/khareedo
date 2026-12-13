import { Suspense } from "react";
import MainBody from "@/components/home/MainBody";
import { LandingMain } from "@/components/home/Landingmain";
import { getCategory } from "@/services/catalog.server";
import { HeroSkeleton, HomeBodySkeleton } from "@/components/ui/StorefrontSkeleton";
import type { Product, ProductList } from "@/types/product";

export const revalidate = 300;
const slugs = ["mobile-accessories", "smartphones", "womens-bags", "mens-watches", "home-decoration", "beauty"];

async function HomeHero({ data }: { data: Promise<ProductList | null> }) {
  const hero = (await data)?.products.slice(0,5) ?? [];
  return <LandingMain products={hero}>{null}</LandingMain>;
}

async function HomeCollections({ data }: { data: Promise<(ProductList | null)[]> }) {
  const lists = await data;
  const collectionImages: Record<string, Product> = {};
  slugs.forEach((slug,index) => { const item = lists[index]?.products[0]; if(item) collectionImages[slug] = item; });
  const products = lists.flatMap(list => list?.products.slice(0,2) ?? []).sort((a,b) => b.rating-a.rating).slice(0,8);
  return <MainBody products={products} collectionImages={collectionImages}/>;
}

export default function HomePage() {
  const requests = slugs.map(slug => getCategory(slug).catch(() => null));
  return <div className="kh-home">
    <Suspense fallback={<HeroSkeleton/>}><HomeHero data={requests[0]}/></Suspense>
    <Suspense fallback={<HomeBodySkeleton/>}><HomeCollections data={Promise.all(requests)}/></Suspense>
  </div>;
}
