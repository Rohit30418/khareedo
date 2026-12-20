"use client";
import HeartIcon from "./HeartIcon";
import type { Product } from "@/types/product";
import { useAppSelector } from "@/store/hooks";
import { useWishlist } from "@/hooks/useWishlist";
import { useIsHydrated } from "@/hooks/useIsHydrated";

export default function WishlistButton({ product }: { product: Product }) {
  const hydrated = useIsHydrated();
  const { toggleItem, busyIds } = useWishlist();
  const storeSaved = useAppSelector((state) =>
    state.wishlist.some((item) => item.id === product.id)
  );
  const saved = hydrated && storeSaved;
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
