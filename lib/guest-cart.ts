import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";
import { computeCartQuantity, notifyCartUpdated, type CartUpdateMode } from "@/lib/cart-count";
function isCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== "object" || Array.isArray(item)) return false;
  const value = item as Record<string, unknown>;
  return typeof value.itemId === "number" && typeof value.title === "string"
    && typeof value.price === "number" && Number.isFinite(value.price)
    && typeof value.discountPercentage === "number" && typeof value.thumbnail === "string"
    && typeof value.quantity === "number" && Number.isInteger(value.quantity) && value.quantity > 0
    && typeof value.status === "string" && typeof value.date === "string"
    && (value.id === undefined || typeof value.id === "string")
    && (value.tempid === undefined || typeof value.tempid === "string");
}
export function readGuestCart(): CartItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem("cartItem") || "[]");
    return Array.isArray(data) ? data.filter(isCartItem).map((item, index) => ({ ...item, tempid: item.tempid || item.id || `legacy-${item.itemId}-${item.date}-${index}` })) : [];
  } catch { return []; }
}
export function writeGuestCart(items: CartItem[]) {
  localStorage.setItem("cartItem", JSON.stringify(items));
  notifyCartUpdated();
}
export function getGuestCartItemQuantity(productId: number): number {
  return readGuestCart()
    .filter((item) => item.itemId === productId)
    .reduce((sum, item) => sum + item.quantity, 0);
}
export function upsertGuestCartItems(
  items: CartItem[],
  product: Pick<Product, "id" | "title" | "price" | "discountPercentage" | "thumbnail">,
  quantity: number,
  mode: CartUpdateMode = "increment",
  createTempId: () => string = () => crypto.randomUUID()
): CartItem[] {
  const existingMatches = items.filter((item) => item.itemId === product.id);
  const existingQty = existingMatches.reduce((sum, item) => sum + item.quantity, 0);
  const nextQty = computeCartQuantity(existingQty, quantity, mode, 99);
  const updatedItem: CartItem = {
    itemId: product.id,
    title: product.title,
    price: product.price,
    discountPercentage: product.discountPercentage ?? 0,
    thumbnail: product.thumbnail,
    quantity: nextQty,
    status: existingMatches[0]?.status ?? "Placed",
    date: existingMatches[0]?.date ?? new Date().toISOString(),
    tempid: existingMatches[0]?.tempid ?? createTempId(),
  };

  if (existingMatches.length === 0) {
    return [...items, updatedItem];
  }

  let replaced = false;
  return items.flatMap((item) => {
    if (item.itemId !== product.id) return [item];
    if (!replaced) {
      replaced = true;
      return [updatedItem];
    }
    return [];
  });
}
export function addGuestCartItem(product: Product, quantity: number) {
  writeGuestCart(upsertGuestCartItems(readGuestCart(), product, quantity, "increment"));
}
export function setGuestCartItemQuantity(product: Product, quantity: number) {
  writeGuestCart(upsertGuestCartItems(readGuestCart(), product, quantity, "set"));
}
