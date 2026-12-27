"use client";
import type { ReactNode } from "react";
import ToastHost from "@/components/layout/toast-host";
import { WishlistProvider } from "@/app/context/wishlistContext";

export default function Providers({
  children,
  isLoggedIn = false,
}: {
  children: ReactNode;
  isLoggedIn?: boolean;
}) {
  return (
    <WishlistProvider isLoggedIn={isLoggedIn}>
      {children}
      <ToastHost />
    </WishlistProvider>
  );
}
