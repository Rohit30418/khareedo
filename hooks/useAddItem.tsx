
"use client";

import { useState } from "react";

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

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to add item");
      }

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
