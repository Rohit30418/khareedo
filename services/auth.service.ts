
"use client";

import { useState } from "react";
import type { RegisterPayload } from "@/types/register";

type ApiError = {
  message: string;
  status?: number;
};

export function useRegister() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function Register(data: RegisterPayload) {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw {
          message: result.message || "Registration failed",
          status: res.status,
        } satisfies ApiError;
      }

      return result;

    } catch (err) {
      const apiError: ApiError =
        err instanceof Error
          ? { message: err.message }
          : (err as ApiError);

      setError(apiError);
      return null;

    } finally {
      setLoading(false);
    }
  }

  return { Register, loading, error };
}
