import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";
import { notifyCartUpdated } from "@/lib/cart-count";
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
export function addGuestCartItem(product: Product, quantity: number) {
  const cartItem: CartItem = {
    itemId: product.id, title: product.title, price: product.price,
    discountPercentage: product.discountPercentage ?? 0, thumbnail: product.thumbnail,
    quantity, status: "Placed", date: new Date().toISOString(), tempid: crypto.randomUUID(),
  };
  writeGuestCart([...readGuestCart(), cartItem]);
}
