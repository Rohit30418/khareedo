import { LandingMain } from "@/components/home/Landingmain";
import { getCategory } from "@/services/catalog.server";

export const revalidate = 300;

export default async function HomePage() {
  const data = await getCategory("mobile-accessories");
  return <LandingMain products={data?.products.slice(0, 8) ?? []} />;
}
