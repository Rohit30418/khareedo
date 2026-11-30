"use client";
import type { Product } from "@/types/product";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleWishlist } from "@/store/wishlist-slice";

export default function WishlistButton({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(state => state.wishlist.some(item => item.id === product.id));
  return <button type="button" className="kh-icon-button rounded-full bg-white dark:bg-neutral-900 shadow-sm p-2"
    aria-label={(saved ? "Remove from wishlist: " : "Save to wishlist: ") + product.title}
    aria-pressed={saved} onClick={() => dispatch(toggleWishlist(product))}>
    <i className={saved ? "fa-solid fa-heart text-red-500" : "fa-regular fa-heart"} aria-hidden="true" />
  </button>;
}
