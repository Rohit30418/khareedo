
"use client";

import { useState } from "react";
import { notifyCartUpdated } from "@/app/context/cartContext";

type ErrorType = {
  message: string;
};

type payloadType={
    productId:number,
    quantity:number
}

export const useUpdateQuantity = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorType | null>(null);

  const updateQuantity = async (payload:payloadType) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to update quantity");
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

  return { updateQuantity, loading, error };
};
