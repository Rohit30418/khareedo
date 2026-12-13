import test from "node:test";
import assert from "node:assert/strict";
import {
  extractServerCartCount,
  formatCartBadge,
  getGuestCartCount,
  normalizeCartCount,
} from "./cart-count";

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
