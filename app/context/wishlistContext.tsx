"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  clearGuestWishlist,
  extractWishlistProducts,
  mergeGuestWishlistIds,
  notifyWishlistUpdated,
  readGuestWishlist,
  toggleWishlistCollection,
  WISHLIST_UPDATED_EVENT,
  writeGuestWishlist,
} from "@/lib/wishlist-utils";
import { toast } from "@/lib/toast";
import type { Product } from "@/types/product";

type WishlistContextType = {
  items: Product[];
  wishlistCount: number;
  isLoading: boolean;
  error: string | null;
  busyIds: number[];
  isSaved: (productId: number) => boolean;
  refreshWishlist: () => Promise<void>;
  toggleItem: (product: Product) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearAll: () => Promise<void>;
  resetWishlist: () => void;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({
  children,
  isLoggedIn,
}: {
  children: ReactNode;
  isLoggedIn: boolean;
}) {
  const [items, setItems] = useState<Product[]>([]);
  const itemsRef = useRef<Product[]>(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const [isLoading, setIsLoading] = useState<boolean>(isLoggedIn);
  const [error, setError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const requestIdRef = useRef(0);
  const syncPromiseRef = useRef<Promise<void> | null>(null);
  const syncedGuestRef = useRef(false);

  const replaceItems = useCallback((nextItems: Product[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const markBusy = useCallback((productId: number, busy: boolean) => {
    setBusyIds((prev) =>
      busy
        ? prev.includes(productId)
          ? prev
          : [...prev, productId]
        : prev.filter((id) => id !== productId)
    );
  }, []);

  const resetWishlist = useCallback(() => {
    requestIdRef.current += 1;
    syncedGuestRef.current = false;
    syncPromiseRef.current = null;
    replaceItems([]);
    setIsLoading(false);
    setError(null);
  }, [replaceItems]);

  const refreshWishlist = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!isLoggedIn) {
      syncedGuestRef.current = false;
      syncPromiseRef.current = null;
      const guestItems = readGuestWishlist();
      if (requestId === requestIdRef.current) {
        replaceItems(guestItems);
        setIsLoading(false);
        setError(null);
      }
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const guestItems = readGuestWishlist();
      if (guestItems.length > 0 && !syncedGuestRef.current) {
        if (!syncPromiseRef.current) {
          const missingIds = mergeGuestWishlistIds([], guestItems);
          syncPromiseRef.current = (async () => {
            if (missingIds.length === 0) {
              syncedGuestRef.current = true;
              return;
            }
            const syncRes = await fetch("/api/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productIds: missingIds }),
            });
            if (syncRes.ok) {
              clearGuestWishlist();
              syncedGuestRef.current = true;
            }
          })().finally(() => {
            syncPromiseRef.current = null;
          });
        }
        await syncPromiseRef.current;
      }

      const res = await fetch("/api/wishlist?limit=50", { cache: "no-store" });
      if (requestId !== requestIdRef.current) return;

      if (res.status === 401) {
        replaceItems(readGuestWishlist());
        setIsLoading(false);
        return;
      }

      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error("Could not load your wishlist");
      }

      if (requestId === requestIdRef.current) {
        replaceItems(extractWishlistProducts(payload));
        setError(null);
      }
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err instanceof Error ? err.message : "Could not load your wishlist");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [isLoggedIn, replaceItems]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        void refreshWishlist();
      }
    });
    return () => {
      active = false;
    };
  }, [refreshWishlist]);

  useEffect(() => {
    const handleStorageOrSync = () => {
      if (!isLoggedIn) {
        replaceItems(readGuestWishlist());
      }
    };
    window.addEventListener(WISHLIST_UPDATED_EVENT, handleStorageOrSync);
    window.addEventListener("storage", handleStorageOrSync);
    return () => {
      window.removeEventListener(WISHLIST_UPDATED_EVENT, handleStorageOrSync);
      window.removeEventListener("storage", handleStorageOrSync);
    };
  }, [isLoggedIn, replaceItems]);

  const toggleItem = useCallback(
    async (product: Product) => {
      if (busyIds.includes(product.id)) return;

      const currentItems = itemsRef.current;
      const wasSaved = currentItems.some((item) => item.id === product.id);
      const next = toggleWishlistCollection(currentItems, product);
      replaceItems(next.items);

      if (!isLoggedIn) {
        writeGuestWishlist(next.items);
        toast.success(next.saved ? "Saved to your wishlist" : "Removed from wishlist");
        return;
      }

      markBusy(product.id, true);
      try {
        const res = await fetch("/api/wishlist", {
          method: wasSaved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });

        if (res.status === 401) {
          writeGuestWishlist(next.items);
          toast.success(next.saved ? "Saved to your wishlist" : "Removed from wishlist");
          return;
        }

        if (!res.ok) {
          throw new Error("Could not update wishlist");
        }

        notifyWishlistUpdated();
        toast.success(next.saved ? "Saved to your wishlist" : "Removed from wishlist");
      } catch {
        // Roll back only this product so concurrent toggles are preserved
        setItems((prev) => {
          const exists = prev.some((item) => item.id === product.id);
          const restored = wasSaved
            ? exists
              ? prev
              : [product, ...prev]
            : prev.filter((item) => item.id !== product.id);
          itemsRef.current = restored;
          return restored;
        });
        toast.error("Could not update wishlist. Try again.");
      } finally {
        markBusy(product.id, false);
      }
    },
    [busyIds, isLoggedIn, markBusy, replaceItems]
  );

  const removeItem = useCallback(
    async (productId: number) => {
      if (busyIds.includes(productId)) return;
      const target = itemsRef.current.find((item) => item.id === productId);
      if (!target) return;

      const nextItems = itemsRef.current.filter((item) => item.id !== productId);
      replaceItems(nextItems);

      if (!isLoggedIn) {
        writeGuestWishlist(nextItems);
        toast.success("Removed from wishlist");
        return;
      }

      markBusy(productId, true);
      try {
        const res = await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (!res.ok && res.status !== 404) {
          throw new Error("Failed to remove item");
        }

        notifyWishlistUpdated();
        toast.success("Removed from wishlist");
      } catch {
        setItems((prev) => {
          const restored = prev.some((item) => item.id === target.id)
            ? prev
            : [target, ...prev];
          itemsRef.current = restored;
          return restored;
        });
        toast.error("Could not remove item from wishlist");
      } finally {
        markBusy(productId, false);
      }
    },
    [busyIds, isLoggedIn, markBusy, replaceItems]
  );

  const clearAll = useCallback(async () => {
    const previous = itemsRef.current;
    if (previous.length === 0) return;

    replaceItems([]);

    if (!isLoggedIn) {
      clearGuestWishlist();
      toast.success("Wishlist cleared");
      return;
    }

    try {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearAll: true }),
      });

      if (!res.ok) {
        throw new Error("Failed to clear wishlist");
      }

      notifyWishlistUpdated();
      toast.success("Wishlist cleared");
    } catch {
      replaceItems(previous);
      toast.error("Could not clear wishlist");
    }
  }, [isLoggedIn, replaceItems]);

  const savedIds = useMemo(() => new Set(items.map((item) => item.id)), [items]);
  const isSaved = useCallback((productId: number) => savedIds.has(productId), [savedIds]);

  const value = useMemo(
    () => ({
      items,
      wishlistCount: items.length,
      isLoading,
      error,
      busyIds,
      isSaved,
      refreshWishlist,
      toggleItem,
      removeItem,
      clearAll,
      resetWishlist,
    }),
    [
      items,
      isLoading,
      error,
      busyIds,
      isSaved,
      refreshWishlist,
      toggleItem,
      removeItem,
      clearAll,
      resetWishlist,
    ]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return context;
}
