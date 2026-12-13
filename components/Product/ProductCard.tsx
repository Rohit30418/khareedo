"use client";
import React, { useMemo } from "react";
import Link from "@/components/ui/StoreLink";
import WishlistButton from "./WishlistButton";
import { toast } from "@/lib/toast";
import LazyImg from "../../common/LazyImg";
import { addGuestCartItem } from "@/lib/guest-cart";
import type { Product } from "@/types/product";
import { slugify } from "../../features/Slugify";
import { useAddItem } from "@/hooks/useAddItem";
const encodeId = (id: number) => btoa(String(id)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");

const ProductCard = ({ item }: { item: Product }) => {


   const {addItem}=useAddItem()
  const productUrl = `/${slugify(item.category)}/${slugify(item.title)}/${encodeId(item.id)}`;
  const priceData = useMemo(() => {
    const original = Math.floor(Number(item.price || 0) * 85);
    const discounted = Math.floor(original * (1 - Number(item.discountPercentage || 0) / 100));
    return { original, discounted };
  }, [item.price, item.discountPercentage]);


  const addToCart = async () => {
    try {
      const added = await addItem(item.id);
      if (!added) {
        addGuestCartItem(item, 1);
      }
      toast.success("Added to your cart");
    } catch {
      toast.error("Could not save the cart in this browser");
    }
  };


  return (
    <article className="kh-card group flex flex-col">
      <div className="kh-card-image relative overflow-hidden">
        <div className="absolute top-2 right-2 z-10"><WishlistButton product={item} /></div>
        {Number(item.discountPercentage) > 0 && (
          <span className="kh-card-discount absolute top-2 left-2 z-10 font-bold px-2.5 py-1">
            {Math.round(item.discountPercentage)}% off
          </span>
        )}
        <Link href={productUrl} className="block h-full" aria-label={`View details for ${item.title}`}>
          <LazyImg alt={item.title} src={item.thumbnail} className="w-full h-full object-contain" />
        </Link>
      </div>
      <div className="kh-card-info flex-1">
        <p className="text-xs text-shop-muted capitalize">{String(item.category).replace(/-/g, " ")}</p>
        <Link href={productUrl} className="block">
          <h3 className="text-shop-ink font-bold text-sm sm:text-base line-clamp-2 hover:text-shop-accent transition-colors">{item.title}</h3>
        </Link>
        <div className="flex items-center gap-1 text-xs text-shop-muted">
          <span className="kh-rating-star" aria-hidden="true">★</span>
          <span aria-label={`Rating ${Number(item.rating || 0).toFixed(1)} out of 5`}>{Number(item.rating || 0).toFixed(1)}</span>
        </div>
        <div className="flex flex-wrap gap-x-2 items-baseline">
          <strong className="kh-card-price">₹{priceData.discounted.toLocaleString("en-IN")}</strong>
          {priceData.original > priceData.discounted && (
            <span className="text-xs text-shop-muted line-through">₹{priceData.original.toLocaleString("en-IN")}</span>
          )}
        </div>
      </div>
      <div className="kh-card-cta">
        <button type="button" className="w-full font-bold" onClick={addToCart}
          aria-label={`Add ${item.title} to cart`}>
          <i className="fa-solid fa-bag-shopping mr-2" aria-hidden="true" /> Add to cart
        </button>
      </div>
    </article>
  );
};

export default ProductCard;