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
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  addWishlistItem,
  clearWishlist,
  removeWishlistItem,
  setWishlist,
} from "@/store/wishlist-slice";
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
  wishlistCount: number;
  isLoading: boolean;
  error: string | null;
  busyIds: number[];
  refreshWishlist: () => Promise<void>;
  toggleItem: (product: Product) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearAll: () => Promise<void>;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({
  children,
  isLoggedIn,
}: {
  children: ReactNode;
  isLoggedIn: boolean;
}) {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.wishlist);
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

  const markBusy = useCallback((productId: number, busy: boolean) => {
    setBusyIds((prev) =>
      busy
        ? prev.includes(productId)
          ? prev
          : [...prev, productId]
        : prev.filter((id) => id !== productId)
    );
  }, []);

  const refreshWishlist = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!isLoggedIn) {
      syncedGuestRef.current = false;
      syncPromiseRef.current = null;
      const guestItems = readGuestWishlist();
      if (requestId === requestIdRef.current) {
        itemsRef.current = guestItems;
        dispatch(setWishlist(guestItems));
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
        const guest = readGuestWishlist();
        itemsRef.current = guest;
        dispatch(setWishlist(guest));
        setIsLoading(false);
        return;
      }

      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error("Could not load your wishlist");
      }

      if (requestId === requestIdRef.current) {
        const fetched = extractWishlistProducts(payload);
        itemsRef.current = fetched;
        dispatch(setWishlist(fetched));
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
  }, [dispatch, isLoggedIn]);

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
        dispatch(setWishlist(readGuestWishlist()));
      }
    };
    window.addEventListener(WISHLIST_UPDATED_EVENT, handleStorageOrSync);
    window.addEventListener("storage", handleStorageOrSync);
    return () => {
      window.removeEventListener(WISHLIST_UPDATED_EVENT, handleStorageOrSync);
      window.removeEventListener("storage", handleStorageOrSync);
    };
  }, [dispatch, isLoggedIn]);

  const toggleItem = useCallback(
    async (product: Product) => {
      if (busyIds.includes(product.id)) return;

      const currentItems = itemsRef.current;
      const wasSaved = currentItems.some((item) => item.id === product.id);
      const next = toggleWishlistCollection(currentItems, product);
      itemsRef.current = next.items;

      if (wasSaved) {
        dispatch(removeWishlistItem(product.id));
      } else {
        dispatch(addWishlistItem(product));
      }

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
        itemsRef.current = currentItems;
        // Roll back optimistic state on failure
        if (wasSaved) {
          dispatch(addWishlistItem(product));
        } else {
          dispatch(removeWishlistItem(product.id));
        }
        toast.error("Could not update wishlist. Try again.");
      } finally {
        markBusy(product.id, false);
      }
    },
    [busyIds, dispatch, isLoggedIn, markBusy]
  );

  const removeItem = useCallback(
    async (productId: number) => {
      if (busyIds.includes(productId)) return;
      const target = itemsRef.current.find((item) => item.id === productId);
      if (!target) return;

      const nextItems = itemsRef.current.filter((item) => item.id !== productId);
      itemsRef.current = nextItems;
      dispatch(removeWishlistItem(productId));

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
        itemsRef.current = [...itemsRef.current, target];
        dispatch(addWishlistItem(target));
        toast.error("Could not remove item from wishlist");
      } finally {
        markBusy(productId, false);
      }
    },
    [busyIds, dispatch, isLoggedIn, markBusy]
  );

  const clearAll = useCallback(async () => {
    const previous = itemsRef.current;
    if (previous.length === 0) return;

    itemsRef.current = [];
    dispatch(clearWishlist());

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
      itemsRef.current = previous;
      dispatch(setWishlist(previous));
      toast.error("Could not clear wishlist");
    }
  }, [dispatch, isLoggedIn]);

  const value = useMemo(
    () => ({
      wishlistCount: items.length,
      isLoading,
      error,
      busyIds,
      refreshWishlist,
      toggleItem,
      removeItem,
      clearAll,
    }),
    [items.length, isLoading, error, busyIds, refreshWishlist, toggleItem, removeItem, clearAll]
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
