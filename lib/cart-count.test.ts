import test from "node:test";
import assert from "node:assert/strict";
import {
  computeCartQuantity,
  extractServerCartCount,
  formatCartBadge,
  getGuestCartCount,
  normalizeCartCount,
} from "./cart-count";
import { upsertGuestCartItems } from "./guest-cart";

test("normalizeCartCount clamps invalid, negative, and fractional numbers", () => {
  assert.equal(normalizeCartCount(5), 5);
  assert.equal(normalizeCartCount(3.9), 3);
  assert.equal(normalizeCartCount(-4), 0);
  assert.equal(normalizeCartCount(NaN), 0);
  assert.equal(normalizeCartCount(Infinity), 0);
  assert.equal(normalizeCartCount(undefined), 0);
  assert.equal(normalizeCartCount(null), 0);
});

test("getGuestCartCount sums item quantities safely", () => {
  assert.equal(getGuestCartCount([]), 0);
  assert.equal(getGuestCartCount([{ quantity: 1 }, { quantity: 3 }]), 4);
  assert.equal(getGuestCartCount([{ quantity: 2 }, { quantity: -1 }, { quantity: "3" }]), 5);
});

test("extractServerCartCount reads meta.totalQuantity and falls back to meta.totalItems", () => {
  assert.equal(
    extractServerCartCount({
      success: true,
      data: [],
      meta: { page: 1, limit: 3, totalQuantity: 7, totalItems: 2, totalPages: 1, subtotal: 500 },
    }),
    7
  );

  assert.equal(
    extractServerCartCount({
      success: true,
      data: [],
      meta: { page: 1, limit: 3, totalQuantity: 0, totalItems: 0, totalPages: 1, subtotal: 0 },
    }),
    0
  );

  assert.equal(
    extractServerCartCount({
      success: true,
      data: [],
      meta: { page: 1, limit: 3, totalItems: 3 },
    }),
    3
  );

  assert.equal(extractServerCartCount(null), 0);
  assert.equal(extractServerCartCount({}), 0);
});

test("formatCartBadge hides 0 and caps values above 99 at 99+", () => {
  assert.equal(formatCartBadge(0), null);
  assert.equal(formatCartBadge(-2), null);
  assert.equal(formatCartBadge(1), "1");
  assert.equal(formatCartBadge(99), "99");
  assert.equal(formatCartBadge(100), "99+");
  assert.equal(formatCartBadge(250), "99+");
});

test("computeCartQuantity supports increment and set modes with clamping", () => {
  assert.equal(computeCartQuantity(0, 3, "increment"), 3);
  assert.equal(computeCartQuantity(2, 3, "increment"), 5);
  assert.equal(computeCartQuantity(98, 5, "increment"), 99);
  assert.equal(computeCartQuantity(5, 2, "set"), 2);
  assert.equal(computeCartQuantity(0, 4, "set"), 4);
  assert.equal(computeCartQuantity(3, 0, "set"), 1);
  assert.equal(computeCartQuantity(3, 150, "set"), 99);
});

test("upsertGuestCartItems updates existing product quantity in set mode and collapses duplicates", () => {
  const product = {
    id: 122,
    title: "iPhone 6",
    price: 299,
    discountPercentage: 7,
    thumbnail: "https://example.com/iphone.jpg",
  };
  const added = upsertGuestCartItems([], product, 3, "set", () => "id-1");
  assert.equal(added.length, 1);
  assert.equal(added[0].quantity, 3);
  assert.equal(added[0].tempid, "id-1");

  const updated = upsertGuestCartItems(added, product, 2, "set", () => "id-2");
  assert.equal(updated.length, 1);
  assert.equal(updated[0].quantity, 2);
  assert.equal(updated[0].tempid, "id-1");

  const withDuplicates = [
    ...added,
    { ...added[0], quantity: 2, tempid: "id-dup" },
  ];
  const collapsed = upsertGuestCartItems(withDuplicates, product, 4, "set", () => "id-3");
  assert.equal(collapsed.length, 1);
  assert.equal(collapsed[0].quantity, 4);

  const incremented = upsertGuestCartItems(updated, product, 3, "increment", () => "id-4");
  assert.equal(incremented.length, 1);
  assert.equal(incremented[0].quantity, 5);
});
