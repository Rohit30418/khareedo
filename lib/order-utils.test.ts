import test from "node:test";
import assert from "node:assert/strict";
import {
  canCancelOrder,
  computeOrderTotals,
  computeUnitPrice,
  formatOrderCode,
  getCancelTransition,
  getOrderTimelineIndex,
  matchesOrderFilter,
  resolveInitialOrderState,
  safeImageUrl,
} from "./order-utils";
import { createOrderSchema, orderActionSchema, orderQuerySchema } from "../validation/order";

test("computeUnitPrice mirrors storefront INR discount pricing", () => {
  assert.equal(computeUnitPrice(100, 10), 7650);
  assert.equal(computeUnitPrice(0, 20), 0);
  assert.equal(computeUnitPrice(50, 0), 4250);
});

test("computeOrderTotals calculates subtotal, shipping, total, and units accurately", () => {
  const result = computeOrderTotals([
    { unitPrice: 1200, quantity: 2 },
    { unitPrice: 450, quantity: 3 },
  ]);
  assert.deepEqual(result, {
    subtotal: 3750,
    shippingFee: 0,
    totalPrice: 3750,
    totalUnits: 5,
  });
});

test("computeOrderTotals ignores zero or negative quantities safely", () => {
  const result = computeOrderTotals([
    { unitPrice: 500, quantity: 0 },
    { unitPrice: 500, quantity: -2 },
    { unitPrice: 250, quantity: 1 },
  ]);
  assert.deepEqual(result, {
    subtotal: 250,
    shippingFee: 0,
    totalPrice: 250,
    totalUnits: 1,
  });
});

test("resolveInitialOrderState sets COD to PENDING payment and CARD/UPI to PAID", () => {
  assert.deepEqual(resolveInitialOrderState("COD"), {
    status: "CONFIRMED",
    paymentStatus: "PENDING",
  });
  assert.deepEqual(resolveInitialOrderState("CARD"), {
    status: "CONFIRMED",
    paymentStatus: "PAID",
  });
  assert.deepEqual(resolveInitialOrderState("UPI"), {
    status: "CONFIRMED",
    paymentStatus: "PAID",
  });
});

test("getCancelTransition handles valid and invalid order cancellation transitions", () => {
  assert.equal(canCancelOrder("PENDING"), true);
  assert.equal(canCancelOrder("CONFIRMED"), true);
  assert.equal(canCancelOrder("PROCESSING"), false);
  assert.equal(canCancelOrder("SHIPPED"), false);
  assert.equal(canCancelOrder("DELIVERED"), false);
  assert.equal(canCancelOrder("CANCELLED"), false);

  assert.deepEqual(getCancelTransition("CONFIRMED", "PAID"), {
    allowed: true,
    status: "CANCELLED",
    paymentStatus: "REFUNDED",
  });
  assert.deepEqual(getCancelTransition("PENDING", "PENDING"), {
    allowed: true,
    status: "CANCELLED",
    paymentStatus: "PENDING",
  });
  assert.equal(getCancelTransition("SHIPPED", "PAID").allowed, false);
  assert.equal(getCancelTransition("CANCELLED", "REFUNDED").allowed, false);
});

test("formatOrderCode returns readable uppercase KH- prefix code", () => {
  assert.equal(formatOrderCode("12ab34cd-56ef-7890"), "KH-12AB34CD");
  assert.equal(formatOrderCode(""), "KH-00000000");
});

test("getOrderTimelineIndex maps active stages and -1 for cancelled", () => {
  assert.equal(getOrderTimelineIndex("PENDING"), 0);
  assert.equal(getOrderTimelineIndex("CONFIRMED"), 1);
  assert.equal(getOrderTimelineIndex("DELIVERED"), 4);
  assert.equal(getOrderTimelineIndex("CANCELLED"), -1);
});

test("matchesOrderFilter filters all, active, delivered, and cancelled orders", () => {
  assert.equal(matchesOrderFilter("CONFIRMED", "all"), true);
  assert.equal(matchesOrderFilter("CONFIRMED", "active"), true);
  assert.equal(matchesOrderFilter("SHIPPED", "active"), true);
  assert.equal(matchesOrderFilter("DELIVERED", "active"), false);
  assert.equal(matchesOrderFilter("DELIVERED", "delivered"), true);
  assert.equal(matchesOrderFilter("CANCELLED", "cancelled"), true);
  assert.equal(matchesOrderFilter("CANCELLED", "active"), false);
});

test("safeImageUrl rejects unsafe schemes", () => {
  assert.equal(safeImageUrl("https://cdn.dummyjson.com/a.png"), "https://cdn.dummyjson.com/a.png");
  assert.equal(safeImageUrl("javascript:alert(1)"), null);
  assert.equal(safeImageUrl("data:image/svg+xml;base64,abc"), null);
  assert.equal(safeImageUrl("/images/item.png"), "/images/item.png");
});

test("createOrderSchema validates shipping details and strips phone formatting", () => {
  const valid = createOrderSchema.safeParse({
    shippingName: "  Aarav Sharma ",
    shippingPhone: "+91 (98765) 43210",
    shippingAddress: "42 MG Road, Indiranagar",
    shippingCity: "Bengaluru",
    shippingState: "Karnataka",
    shippingPincode: "560038",
    shippingCountry: "India",
    paymentMethod: "UPI",
    saveAddress: true,
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.shippingName, "Aarav Sharma");
    assert.equal(valid.data.shippingPhone, "+919876543210");
  }

  const invalid = createOrderSchema.safeParse({
    shippingName: "A",
    shippingPhone: "123",
    shippingAddress: "No",
    shippingCity: "B",
    shippingState: "",
    shippingPincode: "!",
    shippingCountry: "",
    paymentMethod: "CRYPTO",
  });
  assert.equal(invalid.success, false);
});

test("orderQuerySchema and orderActionSchema enforce safe defaults and literals", () => {
  const q = orderQuerySchema.parse({});
  assert.deepEqual(q, { page: 1, limit: 10, filter: "all" });
  assert.equal(orderActionSchema.safeParse({ action: "cancel" }).success, true);
  assert.equal(orderActionSchema.safeParse({ action: "delete" }).success, false);
});
