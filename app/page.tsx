import MainBody from "@/components/home/MainBody";
import { LandingMain } from "@/components/home/Landingmain";
import { getCategory } from "@/services/catalog.server";

export const revalidate = 300;

export default async function HomePage() {
  const data = await getCategory("mobile-accessories");
  const products = data?.products.slice(0, 8) ?? [];
  return <LandingMain products={products}><MainBody products={products} /></LandingMain>;
}
