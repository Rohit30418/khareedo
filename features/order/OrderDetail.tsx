"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import InnerBanner from "@/common/InnerBanner";
import { toast } from "@/lib/toast";
import {
  ORDER_STATUS_LABELS,
  ORDER_TIMELINE_STEPS,
  PAYMENT_STATUS_LABELS,
  canCancelOrder,
  formatCurrencyINR,
  formatPaymentMethod,
  getOrderTimelineIndex,
  sanitizeOrderDate,
  type OrderDTO,
  type OrderStatus,
} from "@/lib/order-utils";

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  CONFIRMED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  PROCESSING: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  SHIPPED: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
};

export default function OrderDetail({
  initialOrder,
}: {
  initialOrder: OrderDTO;
}) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderDTO>(initialOrder);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timelineIndex = getOrderTimelineIndex(order.status);
  const eligibleToCancel = canCancelOrder(order.status);
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    setError(null);
    try {
      const res = await fetch(`/api/order/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (res.status === 401) {
        router.replace(`/login?callbackUrl=${encodeURIComponent(`/order/${order.id}`)}`);
        return;
      }
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Could not cancel order");
      }
      setOrder(payload.data);
      setConfirmCancel(false);
      toast.success("Order cancelled");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not cancel order";
      setError(message);
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="kh-page bg-shop-bg min-h-screen pb-28 text-shop-ink">
      <InnerBanner title={`Order ${order.orderCode}`} />

      <div className="container mx-auto max-w-5xl px-5 pt-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/order"
            className="text-sm font-semibold text-shop-muted hover:text-shop-accent transition"
          >
            ← Back to all orders
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-md text-xs font-bold ${STATUS_BADGE_CLASSES[order.status]}`}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-shop-paper border border-shop-line text-shop-muted">
              {formatPaymentMethod(order.paymentMethod)} ·{" "}
              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </span>
          </div>
        </div>

        {/* Status Timeline */}
        <section
          className="bg-shop-paper border border-shop-line rounded-2xl p-6"
          aria-labelledby="order-progress-heading"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <h2 id="order-progress-heading" className="text-lg font-bold text-shop-ink">
              Order progress
            </h2>
            <span className="text-xs text-shop-muted">
              Placed on {sanitizeOrderDate(order.createdAt)}
            </span>
          </div>

          {order.status === "CANCELLED" ? (
            <div
              role="status"
              className="rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 flex items-start gap-3"
            >
              <i
                className="fa-solid fa-circle-xmark text-rose-600 dark:text-rose-400 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  This order has been cancelled
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                  {order.paymentStatus === "REFUNDED"
                    ? "Your demo payment has been marked as refunded."
                    : "No charge will be collected for this order."}
                </p>
              </div>
            </div>
          ) : (
            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {ORDER_TIMELINE_STEPS.map((step, index) => {
                const completed = index <= timelineIndex;
                const current = index === timelineIndex;
                return (
                  <li
                    key={step.status}
                    className={`rounded-xl border p-3.5 transition ${
                      completed
                        ? "border-shop-accent bg-shop-soft"
                        : "border-shop-line bg-shop-bg opacity-65"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                          completed
                            ? "bg-shop-accent text-white"
                            : "bg-shop-line text-shop-muted"
                        }`}
                        aria-hidden="true"
                      >
                        {completed ? (
                          <i className="fa-solid fa-check" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="text-xs font-bold text-shop-ink">
                        {step.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-shop-muted">
                      {current ? "Current status" : step.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Items List */}
          <section
            className="lg:col-span-8 bg-shop-paper border border-shop-line rounded-2xl p-6"
            aria-labelledby="order-items-heading"
          >
            <div className="flex items-baseline justify-between border-b border-shop-line pb-4 mb-4">
              <h2 id="order-items-heading" className="text-lg font-bold text-shop-ink">
                Items in this order
              </h2>
              <span className="text-xs font-semibold text-shop-muted">
                {totalUnits} {totalUnits === 1 ? "unit" : "units"}
              </span>
            </div>

            <ul className="divide-y divide-shop-line">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex items-center gap-4"
                >
                  <div className="w-20 h-20 rounded-xl bg-shop-photo border border-shop-line overflow-hidden flex items-center justify-center flex-shrink-0">
                    {item.productThumbnail ? (
                      <Image
                        src={item.productThumbnail}
                        alt={item.productName}
                        width={80}
                        height={80}
                        sizes="80px"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <i
                        className="fa-solid fa-box text-xl text-shop-muted"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-shop-ink truncate">
                      {item.productName}
                    </h3>
                    <p className="text-xs text-shop-muted mt-1">
                      Qty {item.quantity} × {formatCurrencyINR(item.unitPrice)}
                    </p>
                  </div>
                  <strong className="text-base font-bold text-shop-ink whitespace-nowrap">
                    {formatCurrencyINR(item.subtotal)}
                  </strong>
                </li>
              ))}
            </ul>
          </section>

          {/* Shipping & Payment Summary */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="bg-shop-paper border border-shop-line rounded-2xl p-6">
              <h2 className="text-base font-bold text-shop-ink mb-3">
                Shipping address
              </h2>
              <p className="text-sm font-semibold text-shop-ink">
                {order.shippingName}
              </p>
              <p className="text-sm text-shop-muted mt-1 leading-relaxed">
                {order.shippingAddress}
                <br />
                {order.shippingCity}, {order.shippingState} {order.shippingPincode}
                <br />
                {order.shippingCountry}
              </p>
              <p className="text-sm text-shop-muted mt-2">
                <i className="fa-solid fa-phone text-xs mr-1.5" aria-hidden="true" />
                {order.shippingPhone}
              </p>
            </section>

            <section className="bg-shop-paper border border-shop-line rounded-2xl p-6">
              <h2 className="text-base font-bold text-shop-ink mb-4">
                Payment summary
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-shop-muted">
                  <span>Method</span>
                  <span className="text-shop-ink font-medium">
                    {formatPaymentMethod(order.paymentMethod)}
                  </span>
                </div>
                <div className="flex justify-between text-shop-muted">
                  <span>Payment status</span>
                  <span className="text-shop-ink font-medium">
                    {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                  </span>
                </div>
                <div className="flex justify-between text-shop-muted">
                  <span>Subtotal</span>
                  <span className="text-shop-ink font-medium">
                    {formatCurrencyINR(order.totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-shop-muted">
                  <span>Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    Free
                  </span>
                </div>
              </div>
              <div className="border-t border-dashed border-shop-line mt-4 pt-4 flex justify-between items-baseline">
                <span className="font-bold text-shop-ink">Total</span>
                <strong className="text-xl font-extrabold text-shop-accent">
                  {formatCurrencyINR(order.totalPrice)}
                </strong>
              </div>
            </section>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-shop-danger/40 bg-shop-danger/10 p-3 text-xs font-medium text-shop-danger"
              >
                {error}
              </p>
            )}

            {eligibleToCancel && (
              <div className="bg-shop-paper border border-shop-line rounded-2xl p-5">
                {!confirmCancel ? (
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    className="w-full py-2.5 rounded-xl border border-shop-danger/40 text-shop-danger font-semibold text-sm hover:bg-shop-danger/10 transition"
                  >
                    Cancel order
                  </button>
                ) : (
                  <div className="space-y-3" role="alertdialog" aria-label="Confirm order cancellation">
                    <p className="text-sm text-shop-ink font-medium">
                      Are you sure you want to cancel this order?
                      {order.paymentStatus === "PAID"
                        ? " Payment status will update to Refunded."
                        : ""}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={() => setConfirmCancel(false)}
                        className="flex-1 py-2 rounded-xl border border-shop-line text-sm font-semibold text-shop-ink hover:bg-shop-soft transition"
                      >
                        Keep order
                      </button>
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={() => void handleCancel()}
                        className="flex-1 py-2 rounded-xl bg-shop-danger text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                      >
                        {cancelling ? "Cancelling..." : "Confirm cancel"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
