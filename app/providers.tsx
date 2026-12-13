"use client";
import { useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { makeStore, type AppStore } from "@/store/store";
import ToastHost from "@/components/layout/toast-host";

export default function Providers({ children }: { children: ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) storeRef.current = makeStore();
  const [queryClient] = useState(() => new QueryClient());
  return <Provider store={storeRef.current}><QueryClientProvider client={queryClient}>
    {children}<ToastHost />
  </QueryClientProvider></Provider>;
}
