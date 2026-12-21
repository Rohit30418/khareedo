"use client";

import { useEffect } from "react";
import Link from "@/components/ui/StoreLink";
import { useAppSelector } from "@/store/hooks";
import { useWishlist } from "@/hooks/useWishlist";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import ProductCard from "./ProductCard";
import InnerBanner from "@/common/InnerBanner";
import { ProductGridSkeleton } from "@/components/ui/StorefrontSkeleton";

export default function Wishlist({ isLoggedIn = true }: { isLoggedIn?: boolean }) {
  const isHydrated = useIsHydrated();
  const storedProducts = useAppSelector((state) => state.wishlist);
  const products = isHydrated ? storedProducts : [];
  const { isLoading, error, refreshWishlist, clearAll } = useWishlist();

  useEffect(() => {
    void refreshWishlist();
  }, [refreshWishlist]);

  return (
    <div className="kh-page">
      <InnerBanner title="Your wishlist" />
      <section className="container mx-auto px-5 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold">Saved products ({products.length})</h2>
            <p className="text-shop-muted mt-1">
              {isLoggedIn
                ? "Synced to your Khareedo account across sessions."
                : "Saved locally in this browser. Sign in to sync across devices."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login?callbackUrl=%2Fwishlist"
                className="kh-pill kh-pill-primary text-sm whitespace-nowrap"
              >
                Sign in to sync
              </Link>
            )}
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  void clearAll();
                }}
                className="kh-pill kh-pill-outline text-sm whitespace-nowrap"
              >
                Clear wishlist
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-shop-ink"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                void refreshWishlist();
              }}
              className="kh-pill kh-pill-outline text-xs"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading && products.length === 0 ? (
          <ProductGridSkeleton count={4} label="Loading saved products" />
        ) : products.length ? (
          <div className="kh-product-grid">
            {products.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="kh-empty">
            <div>
              <h2>Nothing saved yet.</h2>
              <p className="text-shop-muted mt-2 mb-5">
                Tap the heart icon on any product to save it here.
              </p>
              <Link href="/products" className="kh-pill kh-pill-primary">
                Explore products
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
