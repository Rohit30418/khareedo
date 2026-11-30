"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { slugify } from "@/features/Slugify";
import { displayPrice } from "@/utils/catalog";
import type { Product } from "@/types/product";

const productPath = (product: Product) => `/${slugify(product.category)}/${slugify(product.title)}/${btoa(String(product.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")}`;

export function LandingMain({ products, children }: { products: Product[]; children: ReactNode }) {
  const featured = products.slice(0, 5);
  const [index, setIndex] = useState(0);
  const product = featured[index % (featured.length || 1)];
  const move = (delta: number) => setIndex(i => (i + delta + featured.length) % featured.length);
  return <div className="kh-home">
    <section className="kh-edit-hero container mx-auto px-5" aria-labelledby="home-title">
      <div className="kh-edit-copy">
        <p className="kh-edit-label">01 / THE TECH EDIT</p>
        <h1 id="home-title">Your everyday tech,<br/><span>sorted.</span></h1>
        <p>Browse mobile accessories, smartphones and electronics. Compare the details, save your favourites or try the shopping bag.</p>
        <Link href="/productCategory/mobile-accessories" className="kh-pill kh-pill-primary">Shop tech essentials <span aria-hidden="true">↗</span></Link>
        <small>Demo catalogue · No real orders or payments</small>
      </div>
      <div className="kh-edit-visual">
        <div className="kh-edit-image">
          <Image src={product?.images[0] || product?.thumbnail || "/images/headphone.png"} alt={product?.title || "Headphones"} width={640} height={640} sizes="(max-width: 768px) 92vw, 50vw" preload={index === 0} className="kh-edit-photo" />
        </div>
        <div className="kh-edit-caption">
          <div aria-live="polite"><span className="kh-edit-label">FEATURED / {String(index + 1).padStart(2,"0")}</span>
            {product ? <Link href={productPath(product)}><strong>{product.title}</strong><span>₹{displayPrice(product).toLocaleString("en-IN")}</span></Link> : <strong>Explore accessories</strong>}
          </div>
          <div className="kh-edit-controls">
            <button type="button" onClick={() => move(-1)} disabled={featured.length < 2} aria-label="Previous featured product">←</button>
            <button type="button" onClick={() => move(1)} disabled={featured.length < 2} aria-label="Next featured product">→</button>
          </div>
        </div>
      </div>
    </section>
    {children}
  </div>;
}
