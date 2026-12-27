"use client";
import HeartIcon from "./HeartIcon";
import type { Product } from "@/types/product";
import { useWishlist } from "@/hooks/useWishlist";
import { useIsHydrated } from "@/hooks/useIsHydrated";

export default function WishlistButton({ product }: { product: Product }) {
  const hydrated = useIsHydrated();
  const { isSaved, toggleItem, busyIds } = useWishlist();
  const saved = hydrated && isSaved(product.id);
  const busy = busyIds.includes(product.id);

  return (
    <button
      type="button"
      className="kh-icon-button kh-wishlist-toggle"
      aria-label={(saved ? "Remove from wishlist: " : "Save to wishlist: ") + product.title}
      aria-pressed={saved}
      aria-busy={busy}
      disabled={!hydrated || busy}
      onClick={() => {
        void toggleItem(product);
      }}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
