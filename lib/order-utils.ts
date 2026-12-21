export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type PaymentMethod = "COD" | "CARD" | "UPI";

export type OrderFilter = "all" | "active" | "delivered" | "cancelled";

export interface OrderItemDTO {
  id: string;
  orderId: string;
  productId: number;
  productName: string;
  productThumbnail: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderDTO {
  id: string;
  orderCode: string;
  userId: string;
  totalPrice: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingCountry: string;
  items: OrderItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export const ORDER_TIMELINE_STEPS: ReadonlyArray<{
  status: Exclude<OrderStatus, "CANCELLED">;
  label: string;
  description: string;
}> = [
  { status: "PENDING", label: "Order placed", description: "Received by store" },
  { status: "CONFIRMED", label: "Confirmed", description: "Order verified" },
  { status: "PROCESSING", label: "Preparing", description: "Being packed" },
  { status: "SHIPPED", label: "Shipped", description: "On the way" },
  { status: "DELIVERED", label: "Delivered", description: "Arrived safely" },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Preparing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pay on delivery",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: "Cash on delivery",
  CARD: "Card",
  UPI: "UPI",
};

export const ACTIVE_ORDER_STATUSES: ReadonlyArray<OrderStatus> = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
];

export function formatOrderCode(orderId: string): string {
  const cleaned = String(orderId || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  const suffix = cleaned.slice(0, 8) || "00000000";
  return `KH-${suffix}`;
}

export function normalizePaymentMethod(value: unknown): PaymentMethod {
  if (value === "CARD" || value === "UPI" || value === "COD") {
    return value;
  }
  return "COD";
}

export function formatPaymentMethod(value: unknown): string {
  return PAYMENT_METHOD_LABELS[normalizePaymentMethod(value)];
}

export function computeUnitPrice(
  price: number,
  discountPercentage: number = 0
): number {
  const base = Math.floor(Number(price || 0) * 85);
  return Math.max(
    0,
    Math.floor(base * (1 - Number(discountPercentage || 0) / 100))
  );
}

export function computeOrderTotals(
  items: ReadonlyArray<{ unitPrice: number; quantity: number }>
): { subtotal: number; shippingFee: number; totalPrice: number; totalUnits: number } {
  let subtotal = 0;
  let totalUnits = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
    const unit = Math.max(0, Number(item.unitPrice) || 0);
    if (qty === 0) continue;
    subtotal += Math.round(unit * qty * 100) / 100;
    totalUnits += qty;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const shippingFee = 0;
  const totalPrice = Math.round((subtotal + shippingFee) * 100) / 100;

  return { subtotal, shippingFee, totalPrice, totalUnits };
}

export function resolveInitialOrderState(paymentMethod: PaymentMethod): {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
} {
  if (paymentMethod === "CARD" || paymentMethod === "UPI") {
    return { status: "CONFIRMED", paymentStatus: "PAID" };
  }
  return { status: "CONFIRMED", paymentStatus: "PENDING" };
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status === "PENDING" || status === "CONFIRMED";
}

export function getCancelTransition(
  currentStatus: OrderStatus,
  currentPaymentStatus: PaymentStatus
):
  | { allowed: true; status: "CANCELLED"; paymentStatus: PaymentStatus }
  | { allowed: false; reason: string } {
  if (currentStatus === "CANCELLED") {
    return { allowed: false, reason: "Order is already cancelled." };
  }
  if (!canCancelOrder(currentStatus)) {
    return {
      allowed: false,
      reason: "Orders that are already being prepared, shipped, or delivered cannot be cancelled.",
    };
  }
  return {
    allowed: true,
    status: "CANCELLED",
    paymentStatus: currentPaymentStatus === "PAID" ? "REFUNDED" : currentPaymentStatus,
  };
}

export function getOrderTimelineIndex(status: OrderStatus): number {
  if (status === "CANCELLED") return -1;
  return ORDER_TIMELINE_STEPS.findIndex((step) => step.status === status);
}

export function matchesOrderFilter(
  status: OrderStatus,
  filter: OrderFilter
): boolean {
  if (filter === "all") return true;
  if (filter === "active") return ACTIVE_ORDER_STATUSES.includes(status);
  if (filter === "delivered") return status === "DELIVERED";
  if (filter === "cancelled") return status === "CANCELLED";
  return true;
}

export function formatCurrencyINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function sanitizeOrderDate(value: string | Date): string {
  try {
    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Date unavailable";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Date unavailable";
  }
}

export function safeImageUrl(value: string | null | undefined): string | null {
  if (!value || typeof value !== "string") return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return value.startsWith("/") ? value : null;
  }
}

export function serializeOrderRecord(record: {
  id: string;
  userId: string;
  totalPrice: number | string | { toString: () => string };
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingCountry: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  items: ReadonlyArray<{
    id: string;
    orderId: string;
    productId: number;
    productName: string;
    productThumbnail?: string | null;
    quantity: number;
    unitPrice: number | string | { toString: () => string };
    subtotal: number | string | { toString: () => string };
  }>;
}): OrderDTO {
  return {
    id: record.id,
    orderCode: formatOrderCode(record.id),
    userId: record.userId,
    totalPrice: Number(record.totalPrice),
    status: record.status,
    paymentStatus: record.paymentStatus,
    paymentMethod: normalizePaymentMethod(record.paymentMethod),
    shippingName: record.shippingName,
    shippingPhone: record.shippingPhone,
    shippingAddress: record.shippingAddress,
    shippingCity: record.shippingCity,
    shippingState: record.shippingState,
    shippingPincode: record.shippingPincode,
    shippingCountry: record.shippingCountry,
    items: record.items.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      productId: item.productId,
      productName: item.productName,
      productThumbnail: safeImageUrl(item.productThumbnail),
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
    })),
    createdAt:
      record.createdAt instanceof Date
        ? record.createdAt.toISOString()
        : new Date(record.createdAt).toISOString(),
    updatedAt:
      record.updatedAt instanceof Date
        ? record.updatedAt.toISOString()
        : new Date(record.updatedAt).toISOString(),
  };
}
