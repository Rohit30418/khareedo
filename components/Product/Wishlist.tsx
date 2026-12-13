"use client";
import Link from "@/components/ui/StoreLink";
import { useAppSelector } from "@/store/hooks";
import ProductCard from "./ProductCard";
import InnerBanner from "@/common/InnerBanner";

export default function Wishlist() {
  const products = useAppSelector(state => state.wishlist);
  return <div className="kh-page">
    <InnerBanner title="Your wishlist" />
    <section className="container mx-auto px-5 py-12">
      <h2 className="text-2xl font-bold mb-4">Saved products ({products.length})</h2>
      <p className="mb-6">Saved for this browsing session.</p>
      {products.length ? <div className="kh-product-grid">{products.map(item => <ProductCard key={item.id} item={item} />)}</div> :
        <div className="kh-empty"><div><h2>Nothing saved yet.</h2><Link href="/products" className="kh-pill kh-pill-primary">Explore products</Link></div></div>}
    </section>
  </div>;
}
