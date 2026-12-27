import { readGuestCart, writeGuestCart } from "@/lib/guest-cart";

let pending: Promise<number> | null = null;

/**
 * Moves guest bag items into the signed-in user's cart.
 * Returns how many items could not be moved; those stay in localStorage.
 */
export function syncGuestCart(): Promise<number> {
  // Reuse a sync that is already running, so items are not added twice.
  pending ??= moveItems().finally(() => {
    pending = null;
  });
  return pending;
}

async function moveItems(): Promise<number> {
  let failed = 0;

  for (const item of readGuestCart()) {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.itemId,
          quantity: item.quantity,
          mode: "increment",
        }),
      });

      if (!res.ok) {
        failed += 1;
        continue;
      }

      // Remove each item as soon as it is saved.
      writeGuestCart(readGuestCart().filter((saved) => saved.tempid !== item.tempid));
    } catch {
      failed += 1;
    }
  }

  return failed;
}