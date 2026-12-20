import test from "node:test";
import assert from "node:assert/strict";
import {
  extractWishlistCount,
  extractWishlistProducts,
  isSafeCallbackUrl,
  isValidWishlistProductId,
  mergeGuestWishlistIds,
  paginateWishlistItems,
  toggleWishlistCollection,
} from "./wishlist-utils";
import type { Product } from "@/types/product";

function makeProduct(id: number, overrides: Partial<Product> = {}): Product {
  return {
    id,
    title: `Product ${id}`,
    category: "smartphones",
    price: 99,
    discountPercentage: 10,
    thumbnail: `https://cdn.dummyjson.com/products/${id}/thumbnail.webp`,
    images: [],
    rating: 4.5,
    description: "Sample product",
    stock: 10,
    ...overrides,
  };
}

test("isValidWishlistProductId accepts only positive integers", () => {
  assert.equal(isValidWishlistProductId(1), true);
  assert.equal(isValidWishlistProductId(42), true);
  assert.equal(isValidWishlistProductId(0), false);
  assert.equal(isValidWishlistProductId(-3), false);
  assert.equal(isValidWishlistProductId(1.5), false);
  assert.equal(isValidWishlistProductId("1"), false);
  assert.equal(isValidWishlistProductId(null), false);
});

test("toggleWishlistCollection adds missing item at front and removes existing item", () => {
  const p1 = makeProduct(1);
  const p2 = makeProduct(2);

  const added1 = toggleWishlistCollection([], p1);
  assert.equal(added1.saved, true);
  assert.deepEqual(added1.items.map((p) => p.id), [1]);

  const added2 = toggleWishlistCollection(added1.items, p2);
  assert.equal(added2.saved, true);
  assert.deepEqual(added2.items.map((p) => p.id), [2, 1]);

  const removed = toggleWishlistCollection(added2.items, p1);
  assert.equal(removed.saved, false);
  assert.deepEqual(removed.items.map((p) => p.id), [2]);
});

test("mergeGuestWishlistIds returns only valid guest IDs absent on server without duplicates", () => {
  const guest = [makeProduct(1), makeProduct(2), makeProduct(3), makeProduct(2)];
  const missing = mergeGuestWishlistIds([1, 4], guest);
  assert.deepEqual(missing, [2, 3]);
});

test("extractWishlistProducts and extractWishlistCount safely parse API payloads", () => {
  const p1 = makeProduct(10);
  const payload = {
    success: true,
    data: [p1, { invalid: true }],
    meta: { totalItems: 3 },
  };
  assert.equal(extractWishlistProducts(payload).length, 1);
  assert.equal(extractWishlistProducts(payload)[0].id, 10);
  assert.equal(extractWishlistCount(payload), 3);
  assert.equal(extractWishlistCount(null), 0);
});

test("paginateWishlistItems clamps out-of-range pages", () => {
  const items = [1, 2, 3, 4, 5];
  const page2 = paginateWishlistItems(items, 2, 2);
  assert.deepEqual(page2.items, [3, 4]);
  assert.equal(page2.page, 2);
  assert.equal(page2.totalPages, 3);

  const clamped = paginateWishlistItems(items, 99, 2);
  assert.equal(clamped.page, 3);
  assert.deepEqual(clamped.items, [5]);
});

test("isSafeCallbackUrl permits internal relative paths and blocks open redirects", () => {
  assert.equal(isSafeCallbackUrl("/wishlist"), "/wishlist");
  assert.equal(isSafeCallbackUrl("/productCategory/beauty?sort=top"), "/productCategory/beauty?sort=top");
  assert.equal(isSafeCallbackUrl("//evil.com"), "/");
  assert.equal(isSafeCallbackUrl("https://evil.com"), "/");
  assert.equal(isSafeCallbackUrl("/\\evil.com"), "/");
  assert.equal(isSafeCallbackUrl(null), "/");
});
