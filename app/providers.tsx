"use client";
import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { makeStore } from "@/store/store";
import ToastHost from "@/components/layout/toast-host";
import { WishlistProvider } from "@/app/context/wishlistContext";

export default function Providers({
  children,
  isLoggedIn = false,
}: {
  children: ReactNode;
  isLoggedIn?: boolean;
}) {
  const [store] = useState(() => makeStore());
  const [queryClient] = useState(() => new QueryClient());

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <WishlistProvider isLoggedIn={isLoggedIn}>
          {children}
          <ToastHost />
        </WishlistProvider>
      </QueryClientProvider>
    </Provider>
  );
}
