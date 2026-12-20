export const CART_UPDATED_EVENT = "khareedo:cart-updated";

export function notifyCartUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

export function normalizeCartCount(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.floor(num));
}

export function getGuestCartCount(
  items: ReadonlyArray<{ quantity?: unknown }>
): number {
  if (!Array.isArray(items)) return 0;
  return items.reduce(
    (sum, item) => sum + normalizeCartCount(item?.quantity),
    0
  );
}

export function extractServerCartCount(payload: unknown): number {
  if (!payload || typeof payload !== "object") return 0;
  const record = payload as Record<string, unknown>;
  const meta =
    record.meta && typeof record.meta === "object"
      ? (record.meta as Record<string, unknown>)
      : null;

  if (meta && typeof meta.totalQuantity === "number") {
    return normalizeCartCount(meta.totalQuantity);
  }
  if (meta && typeof meta.totalItems === "number") {
    return normalizeCartCount(meta.totalItems);
  }
  if (typeof record.totalQuantity === "number") {
    return normalizeCartCount(record.totalQuantity);
  }
  if (typeof record.totalItems === "number") {
    return normalizeCartCount(record.totalItems);
  }
  return 0;
}

export type CartUpdateMode = "increment" | "set";

export function computeCartQuantity(
  existingQuantity: number,
  requestedQuantity: number,
  mode: CartUpdateMode = "increment",
  max: number = 99
): number {
  const safeMax = Math.max(1, Math.floor(max));
  const existing = normalizeCartCount(existingQuantity);
  const requested = Math.max(1, normalizeCartCount(requestedQuantity));
  const next = mode === "set" ? requested : existing + requested;
  return Math.min(safeMax, Math.max(1, next));
}

export function formatCartBadge(count: number): string | null {
  const normalized = normalizeCartCount(count);
  if (normalized <= 0) return null;
  return normalized > 99 ? "99+" : String(normalized);
}
