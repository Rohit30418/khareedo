"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "@/components/ui/StoreLink";
import Image from "next/image";
import { slugify } from "@/features/Slugify";
import { displayPrice } from "@/utils/catalog";
import type { Product } from "@/types/product";

const productPath = (product: Product) => `/${slugify(product.category)}/${slugify(product.title)}/${btoa(String(product.id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")}`;
const INTERVAL_MS = 5000;

export function LandingMain({ products, children }: { products: Product[]; children: ReactNode }) {
  const featured = products.slice(0, 5);
  const count = featured.length;
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [ready, setReady] = useState<Set<number>>(() => new Set());
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const active = count ? index % count : 0;
  const next = count ? (active + 1) % count : 0;
  const activeReady = ready.has(active);
  const shown = activeReady || previous === null ? active : previous;
  const product = featured[shown];
  const rotating = count > 1 && !paused && !hovered && !focused && !reducedMotion && pageVisible;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    const visibility = () => setPageVisible(!document.hidden);
    sync(); visibility();
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", visibility);
    return () => { media.removeEventListener("change", sync); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  // Wait for the next image before rotating. Never interrupt a shopper using the controls.
  useEffect(() => {
    if (!rotating || !activeReady || !ready.has(next)) return;
    const timer = window.setTimeout(() => { setPrevious(active); setIndex(next); }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, activeReady, active, next, ready]);

  function markReady(i: number) {
    setReady(items => items.has(i) ? items : new Set([...items, i]));
  }
  function move(delta: number) {
    if (count < 2) return;
    setPrevious(shown);
    setIndex((shown + delta + count) % count);
  }
  return <>
    <section className="kh-edit-hero container mx-auto px-5" aria-labelledby="home-title">
      <div className="kh-edit-copy">
        <p className="kh-edit-label">THE TECH EDIT</p>
        <h1 id="home-title">Everyday tech.<br/><span>Better finds.</span></h1>
        <p>Find mobile accessories and everyday electronics for work, travel and home.</p>
        <Link href="/productCategory/mobile-accessories" className="kh-pill kh-pill-primary">Shop tech essentials <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="kh-edit-visual" role="region" aria-roledescription="carousel" aria-label="Featured products" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}}>
        <div className="kh-edit-image kh-hero-carousel">
          {count ? featured.map((item,i) => {
            // Keep the visible and outgoing slides, and warm only the next image after the current one loads.
            if (i !== active && i !== previous && !(activeReady && i === next)) return null;
            return <div key={item.id} className={"kh-hero-slide" + (i === shown ? " is-active" : "")} aria-hidden={i !== shown}>
              {failed.has(i) ? <span className="kh-hero-image-fallback">{item.title}</span> : <Image src={item.images?.[0] || item.thumbnail} alt={item.title} fill sizes="(max-width: 640px) 92vw, 50vw" preload={i===0 && active===0 && previous===null} loading={i===0 && active===0 && previous===null ? undefined : "eager"} className="kh-hero-slide-photo" onLoad={()=>markReady(i)} onError={()=>{setFailed(items=>new Set([...items,i]));markReady(i);}}/>}
            </div>;
          }) : <div className="kh-hero-image-fallback">Explore accessories</div>}
        </div>
        <div className="kh-edit-caption">
          <div className="kh-hero-caption-text" aria-live={rotating ? "off" : "polite"}><span className="kh-edit-label">FEATURED{count ? " / " + String(shown+1).padStart(2,"0") : ""}</span>
            {product ? <Link href={productPath(product)}><strong>{product.title}</strong><span>₹{displayPrice(product).toLocaleString("en-IN")}</span></Link> : <strong>Explore accessories</strong>}
          </div>
          {count > 1 && <div className="kh-edit-controls">
            {!reducedMotion && <button type="button" className="kh-hero-pause" onClick={()=>setPaused(value=>!value)} aria-label={paused ? "Play featured slideshow" : "Pause featured slideshow"}><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor">{paused ? <path d="M8 5v14l11-7Z"/> : <path d="M8 5h3v14H8zM14 5h3v14h-3z"/>}</svg></button>}
            <button type="button" onClick={()=>move(-1)} aria-label="Previous featured product">←</button>
            <button type="button" onClick={()=>move(1)} aria-label="Next featured product">→</button>
          </div>}
        </div>
      </div>
    </section>
    {children}
  </>;
}
