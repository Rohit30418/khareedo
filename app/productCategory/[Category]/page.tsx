import ProductCategory from "@/components/Product/ProductCategory";
export default async function CategoryPage({ params }: { params: Promise<{ Category: string }> }) {
  const { Category } = await params;
  return <ProductCategory key={Category} Category={Category} />;
}
