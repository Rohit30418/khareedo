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
import { readGuestCart } from "@/lib/guest-cart";
import {
  CART_UPDATED_EVENT,
  extractServerCartCount,
  getGuestCartCount,
  normalizeCartCount,
  notifyCartUpdated,
} from "@/lib/cart-count";

export { CART_UPDATED_EVENT, notifyCartUpdated };

type CartContextType = {
  cartCount: number;
  refreshCart: () => Promise<void>;
  setCartCount: (count: number) => void;
  incrementCartCount: (by?: number) => void;
  resetCartCount: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  isLoggedIn,
  initialCount = 0,
}: {
  children: ReactNode;
  isLoggedIn: boolean;
  initialCount?: number;
}) {
  const [cartCount, setCount] = useState<number>(() =>
    normalizeCartCount(initialCount)
  );
  const requestIdRef = useRef(0);

  const setCartCount = useCallback((count: number) => {
    requestIdRef.current += 1;
    setCount(normalizeCartCount(count));
  }, []);

  const incrementCartCount = useCallback((by: number = 1) => {
    requestIdRef.current += 1;
    setCount((prev) => Math.max(0, prev + Math.trunc(Number(by) || 0)));
  }, []);

  const resetCartCount = useCallback(() => {
    requestIdRef.current += 1;
    setCount(0);
  }, []);

  const refreshCart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!isLoggedIn) {
      const guestTotal = getGuestCartCount(readGuestCart());
      if (requestId === requestIdRef.current) {
        setCount(guestTotal);
      }
      return;
    }

    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (requestId !== requestIdRef.current) return;

      if (!res.ok) {
        if (res.status === 401) {
          setCount(0);
        }
        return;
      }

      const data: unknown = await res.json().catch(() => null);
      if (requestId !== requestIdRef.current) return;

      setCount(extractServerCartCount(data));
    } catch {
      // Ignore transient fetch failures so UI stays responsive.
    }
  }, [isLoggedIn]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        void refreshCart();
      }
    });
    return () => {
      active = false;
    };
  }, [refreshCart]);

  useEffect(() => {
    const handleCartUpdated = () => {
      void refreshCart();
    };
    window.addEventListener(CART_UPDATED_EVENT, handleCartUpdated);
    window.addEventListener("storage", handleCartUpdated);
    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, handleCartUpdated);
      window.removeEventListener("storage", handleCartUpdated);
    };
  }, [refreshCart]);

  const value = useMemo(
    () => ({
      cartCount,
      refreshCart,
      setCartCount,
      incrementCartCount,
      resetCartCount,
    }),
    [cartCount, refreshCart, setCartCount, incrementCartCount, resetCartCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}