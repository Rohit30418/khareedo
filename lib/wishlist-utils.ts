import type { Product } from "@/types/product";

export const WISHLIST_UPDATED_EVENT = "khareedo:wishlist-updated";
export const GUEST_WISHLIST_STORAGE_KEY = "khareedo:guest-wishlist";

export function notifyWishlistUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(WISHLIST_UPDATED_EVENT));
  }
}

export function isValidWishlistProductId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function toggleWishlistCollection(
  items: ReadonlyArray<Product>,
  product: Product
): { items: Product[]; saved: boolean } {
  const exists = items.some((item) => item.id === product.id);
  if (exists) {
    return {
      items: items.filter((item) => item.id !== product.id),
      saved: false,
    };
  }
  return {
    items: [product, ...items],
    saved: true,
  };
}

export function mergeGuestWishlistIds(
  serverIds: ReadonlyArray<number>,
  guestItems: ReadonlyArray<{ id?: unknown }>
): number[] {
  const seen = new Set(serverIds.filter(isValidWishlistProductId));
  const missing: number[] = [];
  for (const item of guestItems) {
    if (isValidWishlistProductId(item?.id) && !seen.has(item.id)) {
      seen.add(item.id);
      missing.push(item.id);
    }
  }
  return missing;
}

function isStoredProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    isValidWishlistProductId(record.id) &&
    typeof record.title === "string" &&
    typeof record.category === "string" &&
    typeof record.price === "number" &&
    Number.isFinite(record.price) &&
    typeof record.thumbnail === "string"
  );
}

export function extractWishlistProducts(payload: unknown): Product[] {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as Record<string, unknown>).data;
  if (!Array.isArray(data)) return [];
  return data.filter(isStoredProduct);
}

export function extractWishlistCount(payload: unknown): number {
  if (!payload || typeof payload !== "object") return 0;
  const record = payload as Record<string, unknown>;
  const meta =
    record.meta && typeof record.meta === "object"
      ? (record.meta as Record<string, unknown>)
      : null;
  if (meta && typeof meta.totalItems === "number" && Number.isFinite(meta.totalItems)) {
    return Math.max(0, Math.floor(meta.totalItems));
  }
  return extractWishlistProducts(payload).length;
}

export function paginateWishlistItems<T>(
  items: ReadonlyArray<T>,
  page: number,
  limit: number
): { items: T[]; page: number; totalItems: number; totalPages: number } {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit) || 12));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page) || 1));
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    page: safePage,
    totalItems,
    totalPages,
  };
}

export function readGuestWishlist(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const deduped: Product[] = [];
    const seen = new Set<number>();
    for (const entry of parsed) {
      if (isStoredProduct(entry) && !seen.has(entry.id)) {
        seen.add(entry.id);
        deduped.push(entry);
      }
    }
    return deduped;
  } catch {
    return [];
  }
}

export function writeGuestWishlist(items: ReadonlyArray<Product>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_WISHLIST_STORAGE_KEY, JSON.stringify(items));
    notifyWishlistUpdated();
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGuestWishlist(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_WISHLIST_STORAGE_KEY);
    notifyWishlistUpdated();
  } catch {
    // Ignore storage errors
  }
}

export function isSafeCallbackUrl(raw: string | null | undefined, fallback = "/"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}
