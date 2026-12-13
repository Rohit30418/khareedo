
"use client";

import { useState } from "react";
import { notifyCartUpdated } from "@/app/context/cartContext";

type ErrorType = {
  message: string;
};

export const useAddItem = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorType | null>(null);

  const addItem = async (id: number) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: id,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to add item");
      }

      notifyCartUpdated();
      return data;

    } catch (error: unknown) {
      setError({
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong",
      });

    } finally {
      setLoading(false);
    }
  };

  return { addItem, loading, error };
};
