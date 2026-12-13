"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";

type CartContextType = {
  cartCount: number;
  setCartCount: (count: number) => void;
  incrementCartCount: (by?: number) => void;
  resetCartCount: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  initialCount = 5,
}: {
  children: ReactNode;
  initialCount?: number;
}) {
  const [cartCount, setCount] = useState<number>(initialCount);

  const setCartCount = useCallback((count: number) => {
    setCount(Math.max(0, Math.floor(Number(count) || 0)));
  }, []);

  const incrementCartCount = useCallback((by: number = 1) => {
    setCount(prev => Math.max(0, prev + by));
  }, []);

  const resetCartCount = useCallback(() => setCount(0), []);

  const value = useMemo(
    () => ({ cartCount, setCartCount, incrementCartCount, resetCartCount }),
    [cartCount, setCartCount, incrementCartCount, resetCartCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}