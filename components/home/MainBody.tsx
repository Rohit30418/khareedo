import Link from "@/components/ui/StoreLink";
import Image from "next/image";
import ProductCard from "@/components/Product/ProductCard";
import type { Product } from "@/types/product";

const collections = [
  { title: "Electronics", slug: "smartphones" },
  { title: "Women", slug: "womens-bags" },
  { title: "Men", slug: "mens-watches" },
  { title: "Home & living", slug: "home-decoration" },
  { title: "Beauty", slug: "beauty" },
  { title: "Accessories", slug: "mobile-accessories" },
];

export default function MainBody({ products, collectionImages = {} }: { products: Product[]; collectionImages?: Record<string, Product> }) {
  const watch = collectionImages["mens-watches"];
  return <div className="kh-edit-body container mx-auto">
    <section aria-labelledby="kh-categories-title" className="kh-edit-section">
      <div className="kh-edit-section-head"><h2 id="kh-categories-title">Shop by category</h2><Link href="/products" className="kh-edit-link">Explore shop ↗</Link></div>
      <div className="kh-edit-collections">
        {collections.map((item,index) => <Link href={"/productCategory/" + item.slug} key={item.slug} className="kh-edit-collection">
          <div className="kh-edit-collection-image">
            {collectionImages[item.slug] ? <div className="kh-edit-collection-media"><Image src={collectionImages[item.slug].thumbnail} alt="" fill sizes="(max-width: 900px) 30vw, 16vw" className="kh-edit-collection-photo" /></div> : <span className="kh-edit-collection-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>}
          </div>
          <h3>{item.title}</h3><span aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </section>
    <section className="kh-edit-section" aria-labelledby="featured-title">
      <div className="kh-edit-section-head"><h2 id="featured-title">Featured products</h2><Link href="/products" className="kh-edit-link">Shop more ↗</Link></div>
      {products.length ? <div className="kh-product-grid">{products.map(product => <ProductCard key={product.id} item={product}/>)}</div> : <p>Featured products are temporarily unavailable.</p>}
    </section>
    {watch && <section className="kh-edit-note"><Image src={watch.thumbnail} width={640} height={320} sizes="(max-width: 640px) 95vw, 50vw" alt={watch.title} /><div><p className="kh-edit-label">THE WATCH COLLECTION</p><h2>Time for a new classic.</h2><p>Browse watches and find a style for every day.</p><Link href="/productCategory/mens-watches" className="kh-pill kh-pill-primary">Shop watches ↗</Link></div></section>}
  </div>;
}
