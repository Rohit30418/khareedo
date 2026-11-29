import AboutProduct from "@/components/Product/AboutProduct";
export default async function ProductPage({ params }: { params: Promise<{ category: string; slug: string; encId: string }> }) {
  const { encId } = await params;
  return <AboutProduct key={encId} encId={encId} />;
}
