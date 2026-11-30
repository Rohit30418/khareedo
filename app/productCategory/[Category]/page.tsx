import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductCategory from "@/components/Product/ProductCategory";
import { getCategory } from "@/services/catalog.server";
import { prettyCategory } from "@/utils/catalog";

type Props = { params: Promise<{ Category: string }> };
export const revalidate = 300;

// Generate these collections at build time; other categories can be generated on demand.
export function generateStaticParams() {
  return ["mobile-accessories", "smartphones", "home-decoration", "beauty"].map(Category => ({ Category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { Category } = await params;
  const title = prettyCategory(Category);
  return { title, description: `Explore ${title.toLowerCase()} in the Khareedo catalogue.` };
}

export default async function CategoryPage({ params }: Props) {
  const { Category } = await params;
  const data = await getCategory(Category);
  if (!data || !data.products.length) notFound();
  return <ProductCategory key={Category} Category={Category} products={data.products} />;
}
