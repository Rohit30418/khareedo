"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useFetchApi } from "@/services/useFetchApi";
import { slugify } from "@/features/Slugify";
import { displayPrice } from "@/utils/catalog";
import MainBody from "./MainBody";
import type { Product, ProductList } from "@/types/product";

// Keep the original 3D control visible; restore its viewer after the React 19 compatibility check.
const productPath = (product: Product | null) =>
  product ? `/${slugify(product.category)}/${slugify(product.title)}/${btoa(String(product.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")}`
    : "/productCategory/mobile-accessories";

export const LandingMain = () => {
  const { data } = useFetchApi<ProductList>("products/category/mobile-accessories/?limit=5");
  const featured = data?.products || [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const product = featured.length ? featured[selectedIndex % featured.length] : null;
  const imageSource = product?.images?.[0] || product?.thumbnail || "/images/headphone.png";

  const changeProduct = (delta: number) => {
    if (featured.length < 2) return;
    setSelectedIndex(current => (current + delta + featured.length) % featured.length);
  };


  return (
    <div className="kh-home kh-experience-home">
      <section className="kh-wow-hero" aria-labelledby="kh-wow-heading">
        <div className="kh-wow-noise" aria-hidden="true"/>
        <div className="container mx-auto px-5 kh-wow-container">
          <div className="kh-wow-eyebrow">
            <span className="kh-wow-eyebrow-line" aria-hidden="true"/>
            KHAREEDO / THE GOOD STUFF, IN ONE PLACE
          </div>
          <div className="kh-wow-grid">
            <div className="kh-wow-copy">
              <h1 id="kh-wow-heading">
                Everyday finds.<br/><em>Extraordinary</em><br/>little details<span className="kh-wow-dot">.</span>
              </h1>
              <p className="kh-wow-lede">The things you use every day deserve a little more thought. Discover curated tech, home and lifestyle collections in a shopping experience designed around you.</p>
              <div className="kh-wow-actions">
                <Link href="/productCategory/mobile-accessories" className="kh-wow-cta">
                  Explore the collection <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/>
                </Link>
                <button className="kh-wow-ghost" type="button" disabled title="3D viewer will be restored after the React 19 dependency and model check">
                  <span><i className="fa-solid fa-cube" aria-hidden="true"/></span> View in 3D
                </button>
              </div>
              <div className="kh-wow-proof" aria-label="Demo experience features">
                <span><i className="fa-solid fa-check" aria-hidden="true"/> Real product catalogue</span>
                <span><i className="fa-solid fa-check" aria-hidden="true"/> Interactive browsing</span>
                <span><i className="fa-solid fa-check" aria-hidden="true"/> Demo checkout</span>
              </div>
            </div>
            <div className="kh-wow-stage">
              <div className="kh-wow-stage-halo" aria-hidden="true">
                <span className="kh-wow-ring kh-wow-ring-one"/>
                <span className="kh-wow-ring kh-wow-ring-two"/>
              </div>
              <div className="kh-wow-stage-tag"><span className="kh-wow-live-dot"/> THE EDIT / 01</div>
              <div className="kh-wow-object-wrap" key={product?.id || "fallback"}>
                <img src={imageSource} alt={product?.title || "Featured headphones"} width={570} height={570} fetchPriority="high" decoding="async" className="kh-wow-image"/>
              </div>
              <div className="kh-wow-floating-note" aria-hidden="true"><i className="fa-solid fa-star"/> GOOD DESIGN / GOOD FINDS</div>
              <div className="kh-wow-product-bar">
                <div className="kh-wow-product-info" aria-live="polite" aria-atomic="true">
                  <span>IN THE SPOTLIGHT</span>
                  <strong>{product?.title || "Explore audio essentials"}</strong>
                  {product && <small>₹{displayPrice(product).toLocaleString("en-IN")}</small>}
                </div>
                <div className="kh-wow-controls">
                  {product && <Link href={productPath(product)} aria-label={"View " + product.title} title="View product">
                    <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/>
                  </Link>}
                  <button type="button" disabled={featured.length < 2} aria-label="Previous featured product" onClick={() => changeProduct(-1)}><i className="fa-solid fa-arrow-left" aria-hidden="true"/></button>
                  <button type="button" disabled={featured.length < 2} aria-label="Next featured product" onClick={() => changeProduct(1)}><i className="fa-solid fa-arrow-right" aria-hidden="true"/></button>
                </div>
              </div>
            </div>
          </div>
          <div className="kh-wow-footer-row">
            <span>DISCOVER / EXPLORE / ENJOY</span>
            <a href="#kh-categories-title">Explore collections <i className="fa-solid fa-arrow-down" aria-hidden="true"/></a>
            <span>A SHOPPING EXPERIENCE BY ROHIT PANT</span>
          </div>
        </div>
      </section>

      <MainBody />


    </div>
  );
};