import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/ui/StorefrontSkeleton";
import type { Metadata } from "next";
import ProductCard from "@/components/Product/ProductCard";
import InnerBanner from "@/common/InnerBanner";
import { searchProducts } from "@/services/catalog.server";

export const metadata: Metadata = { title: "Search products", description: "Find products by name in the Khareedo demonstration catalogue.", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const query = (typeof raw === "string" ? raw : "").trim().slice(0, 100);
  return <div className="kh-page">
    <InnerBanner title="Search products" />
    <section className="container mx-auto px-5 py-12">
      <form action="/search" method="get" className="flex flex-wrap items-center gap-3 mb-6">
        <input name="q" defaultValue={query} maxLength={100} type="search" aria-label="Search products" placeholder="Find a product" className="kh-search-field border rounded-lg p-3 flex-1 min-w-0" />
        <button className="kh-pill kh-pill-primary" type="submit">Search</button>
      </form>
      {query ? <Suspense key={query} fallback={<ProductGridSkeleton label="Searching products"/>}><SearchResults query={query}/></Suspense> : <p>Search the demo catalogue by product name.</p>}
    </section>
  </div>;
}

async function SearchResults({ query }: { query: string }) {
  const results = await searchProducts(query);
  return <><h2 className="text-2xl font-bold mb-6">{results.total} results for “{query}”</h2>{results.products.length ? <div className="kh-product-grid">{results.products.map(product => <ProductCard key={product.id} item={product}/>)}</div> : <p>No products found. Try a different search.</p>}</>;
}
