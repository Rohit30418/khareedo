import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/Product/ProductCard";
import type { Product } from "@/types/product";

const collections = [
  { title: "Electronics", slug: "smartphones", detail: "Phones and accessories", number: "01" },
  { title: "Home & living", slug: "home-decoration", detail: "Furniture and home details", number: "02" },
  { title: "Beauty", slug: "beauty", detail: "Makeup and skincare", number: "03" },
];

export default function MainBody({ products, collectionImages = {} }: { products: Product[]; collectionImages?: Record<string, Product> }) {
  return <div className="kh-edit-body container mx-auto px-5">
    <section aria-labelledby="kh-categories-title" className="kh-edit-section">
      <div className="kh-edit-section-head"><h2 id="kh-categories-title">Shop by collection</h2><p>Explore the demo catalogue by department.</p></div>
      <div className="kh-edit-collections">
        {collections.map(item => <Link href={"/productCategory/" + item.slug} key={item.slug} className="kh-edit-collection">
          <div className="kh-edit-collection-image">
            {collectionImages[item.slug] ? <Image src={collectionImages[item.slug].thumbnail} alt={collectionImages[item.slug].title} width={400} height={400} sizes="(max-width: 640px) 90vw, 33vw" /> : <span className="kh-edit-collection-number">{item.number}</span>}
          </div>
          <div><h3>{item.title}</h3><p>{item.detail}</p></div><span aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </section>
    <section className="kh-edit-section" aria-labelledby="featured-title">
      <div className="kh-edit-section-head"><h2 id="featured-title">Featured finds</h2><Link href="/productCategory/mobile-accessories" className="kh-edit-link">View accessories ↗</Link></div>
      {products.length ? <div className="kh-product-grid">{products.map(product => <ProductCard key={product.id} item={product}/>)}</div> : <p>Featured products are unavailable. Explore another collection.</p>}
    </section>
    <section className="kh-edit-note"><div><h2>A store built to learn.</h2><p>Khareedo is an independent Next.js portfolio project. Product information comes from a public demonstration catalogue; no orders or payments are processed.</p></div><Link href="/about" className="kh-pill kh-pill-outline">About Khareedo ↗</Link></section>
  </div>;
}
