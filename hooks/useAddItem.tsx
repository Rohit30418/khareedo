
"use client";

import { useState } from "react";
import { notifyCartUpdated } from "@/app/context/cartContext";
import type { CartUpdateMode } from "@/lib/cart-count";

type ErrorType = {
  message: string;
};

type SetItemQuantityResult =
  | { ok: true; data: unknown }
  | { ok: false; unauthorized: boolean; message: string };

export const useAddItem = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorType | null>(null);

  const sendCartMutation = async (
    productId: number,
    quantity: number = 1,
    mode: CartUpdateMode = "increment"
  ): Promise<SetItemQuantityResult> => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity,
          mode,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = data?.message || "Failed to add item";
        setError({ message });
        return {
          ok: false,
          unauthorized: res.status === 401,
          message,
        };
      }

      notifyCartUpdated();
      return { ok: true, data };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError({ message });
      return { ok: false, unauthorized: false, message };
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (
    id: number,
    quantity: number = 1,
    mode: CartUpdateMode = "increment"
  ) => {
    const result = await sendCartMutation(id, quantity, mode);
    return result.ok ? result.data : undefined;
  };

  const setItemQuantity = async (id: number, quantity: number) => {
    return sendCartMutation(id, quantity, "set");
  };

  return { addItem, setItemQuantity, loading, error };
};
