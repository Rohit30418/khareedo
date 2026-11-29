"use client";
import React from "react";
import Link from "next/link";
import { useFetchApi } from "@/services/useFetchApi";
import ProductCard from "@/components/Product/ProductCard";
import Cardloader from "@/components/Product/Cardloader";
import { slugify } from "@/features/Slugify";
import type { ProductList } from "@/types/product";
import { displayPrice } from "@/utils/catalog";

const collections = [
  { name:"Tech essentials", slug:"mobile-accessories", eyebrow:"ACCESSORIES", icon:"fa-headphones", variant:"tech", copy:"Details that make a difference." },
  { name:"Stay connected", slug:"smartphones", eyebrow:"SMARTPHONES", icon:"fa-mobile-screen", variant:"phones", copy:"Find your everyday companion." },
  { name:"Thoughtful living", slug:"home-decoration", eyebrow:"AT HOME", icon:"fa-couch", variant:"home", copy:"Little things for better spaces." },
  { name:"Your daily ritual", slug:"beauty", eyebrow:"BEAUTY", icon:"fa-sparkles", variant:"beauty", copy:"Create a moment just for you." }
];

const MainBody = () => {
  const {data, isLoading, isError, refetch} = useFetchApi<ProductList>("products/category/mobile-accessories/?limit=8");
  const products = data?.products || [];
  const heroProduct = products[0];
  const heroProductLink = heroProduct ?
    `/${slugify(heroProduct.category)}/${slugify(heroProduct.title)}/${btoa(String(heroProduct.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")}` : "/productCategory/mobile-accessories";

  return (
    <div className="kh-premium-home">
      <section className="kh-home-section kh-home-section-first" aria-labelledby="kh-categories-title">
        <div className="container mx-auto px-5">
          <div className="kh-editorial-heading">
            <div><span className="kh-editorial-overline">EXPLORE THE STORE</span>
              <h2 id="kh-categories-title">Designed around <em>your everyday.</em></h2></div>
            <p>Curated collections to discover the things that fit your life, your style and your space.</p>
          </div>
          <div className="kh-bento-collections">
            {collections.map((item,index) => (
              <Link href={"/productCategory/"+item.slug} className={"kh-bento-collection kh-bento-"+item.variant} key={item.slug}>
                <span className="kh-bento-number">0{index+1} / {item.eyebrow}</span>
                <span className="kh-bento-icon"><i className={"fa-solid "+item.icon} aria-hidden="true"/></span>
                <span className="kh-bento-bottom">
                  <span><strong>{item.name}</strong><small>{item.copy}</small></span>
                  <span className="kh-bento-arrow" aria-hidden="true"><i className="fa-solid fa-arrow-up-right"/></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="kh-home-section" id="shop-featured" aria-labelledby="kh-featured-title">
        <div className="container mx-auto px-5">
          <div className="kh-editorial-heading">
            <div><span className="kh-editorial-overline">DISCOVER / FEATURED</span>
              <h2 id="kh-featured-title">Good finds. <em>No distractions.</em></h2></div>
            <Link href="/productCategory/mobile-accessories" className="kh-text-action">Shop the full collection <i className="fa-solid fa-arrow-right" aria-hidden="true"/></Link>
          </div>
          {isLoading ? (
            <div className="kh-product-grid" aria-label="Loading featured products">{Array.from({length:8},(_,i)=><Cardloader key={i}/>)}</div>
          ) : isError ? (
            <div className="kh-listing-empty" role="alert">
              <i className="fa-solid fa-wifi" aria-hidden="true"/>
              <h3>Products aren't loading</h3><p>Please check your connection.</p>
              <button type="button" className="kh-pill kh-pill-primary" onClick={() => refetch()}>Retry</button>
            </div>
          ) : products.length ? (
            <div className="kh-product-grid">{products.map(product=><ProductCard key={product.id} item={product}/>)}</div>
          ) : <p className="kh-description">No featured items are available. Explore another category.</p>}
        </div>
      </section>

      <section className="kh-home-section kh-feature-story-section" aria-labelledby="kh-feature-story-title">
        <div className="container mx-auto px-5">
          <div className="kh-feature-story">
            <div className="kh-story-copy">
              <span className="kh-story-overline">THE LITTLE DETAILS</span>
              <h2 id="kh-feature-story-title">A closer look.<br/><em>A better choice.</em></h2>
              <p>Explore product images, compare details and choose what belongs in your day-to-day.</p>
              <Link className="kh-pill kh-pill-primary" href={heroProductLink}>
                {heroProduct ? "Explore featured product" : "Explore accessories"} <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/>
              </Link>
              {heroProduct && <span className="kh-story-meta">Featured item from the current catalogue · { "₹" + displayPrice(heroProduct).toLocaleString("en-IN") }</span>}
            </div>
            <div className="kh-story-visual">
              <span className="kh-story-orbit" aria-hidden="true"/>
              <img src={heroProduct?.thumbnail || "/images/headphone.png"} alt={heroProduct?.title || "Featured headphones"} loading="lazy"/>
            </div>
          </div>
        </div>
      </section>

      <section className="kh-home-section" aria-labelledby="kh-shopping-title">
        <div className="container mx-auto px-5">
          <div className="kh-editorial-heading">
            <div><span className="kh-editorial-overline">EFFORTLESS BY DESIGN</span>
              <h2 id="kh-shopping-title">From discovery <em>to your bag.</em></h2></div>
            <p>The details of a smooth shopping experience, made to work across screen sizes.</p>
          </div>
          <div className="kh-value-grid">
            <article className="kh-value-card">
              <span className="kh-value-icon"><i className="fa-solid fa-sliders" aria-hidden="true"/></span>
              <span className="kh-value-num">01 / DISCOVER</span>
              <h3>Find the right fit.</h3>
              <p>Explore categories, filter by budget and rating, and compare products without the clutter.</p>
            </article>
            <article className="kh-value-card">
              <span className="kh-value-icon"><i className="fa-regular fa-images" aria-hidden="true"/></span>
              <span className="kh-value-num">02 / EXPLORE</span>
              <h3>See the details.</h3>
              <p>View product imagery, specifications, availability signals and related items before deciding.</p>
            </article>
            <article className="kh-value-card">
              <span className="kh-value-icon"><i className="fa-solid fa-bag-shopping" aria-hidden="true"/></span>
              <span className="kh-value-num">03 / TRY THE FLOW</span>
              <h3>Keep it simple.</h3>
              <p>Use a guest cart or sign in to explore the demo checkout. Card payments are simulated.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="kh-home-section kh-final-call-section">
        <div className="container mx-auto px-5">
          <div className="kh-final-call">
            <span>KHAREEDO / SHOPPING MADE SIMPLE</span>
            <h2>Less noise.<br/><em>More to discover.</em></h2>
            <div>
              <p>An independent React commerce project with real interactive browsing and cart flows. Built for exploration.</p>
              <Link href="/productCategory/smartphones" className="kh-pill kh-pill-light">Discover smartphones <i className="fa-solid fa-arrow-right" aria-hidden="true"/></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
export default MainBody;
