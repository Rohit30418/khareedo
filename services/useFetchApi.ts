"use client";
import { useQuery } from "@tanstack/react-query";
export function useFetchApi<T>(endPoint: string | null) {
  return useQuery<T>({
    queryKey: ["fetchApi", endPoint],
    enabled: Boolean(endPoint),
    queryFn: async ({ signal }) => {
      const response = await fetch("https://dummyjson.com/" + endPoint, { signal });
      if (!response.ok) throw new Error("Catalogue request failed: " + response.status);
      return (await response.json()) as T;
    },
    staleTime: 5 * 60 * 1000,
  });
}
