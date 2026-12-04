"use client";
import HeartIcon from "./HeartIcon";
import type { Product } from "@/types/product";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleWishlist } from "@/store/wishlist-slice";

export default function WishlistButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(state => state.wishlist.some(item => item.id === product.id));
  return <button type="button" className="kh-icon-button kh-wishlist-toggle"
    aria-label={(saved ? "Remove from wishlist: " : "Save to wishlist: ") + product.title}
    aria-pressed={saved} onClick={() => dispatch(toggleWishlist(product))}>
    <HeartIcon filled={saved} />
  </button>;
}
