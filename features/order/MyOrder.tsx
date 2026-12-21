"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import InnerBanner from "@/common/InnerBanner";
import { ProductGridSkeleton } from "@/components/ui/StorefrontSkeleton";
import { toast } from "@/lib/toast";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  canCancelOrder,
  formatCurrencyINR,
  formatPaymentMethod,
  sanitizeOrderDate,
  type OrderDTO,
  type OrderFilter,
  type OrderStatus,
} from "@/lib/order-utils";

interface OrdersMeta {
  page: number;
  limit: number;
  filter: OrderFilter;
  totalItems: number;
  totalPages: number;
  counts: {
    all: number;
    active: number;
    delivered: number;
    cancelled: number;
  };
}

const FILTER_TABS: ReadonlyArray<{ key: OrderFilter; label: string }> = [
  { key: "all", label: "All orders" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  CONFIRMED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  PROCESSING: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  SHIPPED: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
};

const ORDERS_PER_PAGE = 6;

const MyOrder = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [meta, setMeta] = useState<OrdersMeta>({
    page: 1,
    limit: ORDERS_PER_PAGE,
    filter: "all",
    totalItems: 0,
    totalPages: 1,
    counts: { all: 0, active: 0, delivered: 0, cancelled: 0 },
  });
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchOrders = useCallback(
    async (nextPage: number, nextFilter: OrderFilter) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/order?page=${nextPage}&limit=${ORDERS_PER_PAGE}&filter=${nextFilter}`,
          { cache: "no-store" }
        );
        if (res.status === 401) {
          router.replace("/login?callbackUrl=%2Forder");
          return;
        }
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || "Couldn't load your orders");
        }
        setOrders(Array.isArray(payload.data) ? payload.data : []);
        if (payload.meta) {
          setMeta(payload.meta);
          if (payload.meta.page !== nextPage) {
            setPage(payload.meta.page);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load your orders");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const res = await fetch(
          `/api/order?page=${page}&limit=${ORDERS_PER_PAGE}&filter=${filter}`,
          { cache: "no-store" }
        );
        if (!active) return;
        if (res.status === 401) {
          router.replace("/login?callbackUrl=%2Forder");
          return;
        }
        const payload = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || "Couldn't load your orders");
        }
        setError(null);
        setOrders(Array.isArray(payload.data) ? payload.data : []);
        if (payload.meta) {
          setMeta(payload.meta);
          if (payload.meta.page !== page) {
            setPage(payload.meta.page);
          }
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Couldn't load your orders");
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [page, filter, router]);

  const handleFilterChange = (nextFilter: OrderFilter) => {
    if (nextFilter === filter) return;
    setConfirmCancelId(null);
    setFilter(nextFilter);
    setPage(1);
  };

  const handleCancelOrder = async (orderId: string) => {
    if (cancellingId) return;
    setCancellingId(orderId);
    try {
      const res = await fetch(`/api/order/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (res.status === 401) {
        router.replace("/login?callbackUrl=%2Forder");
        return;
      }
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Could not cancel order");
      }
      setConfirmCancelId(null);
      toast.success("Order cancelled");
      await fetchOrders(page, filter);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="kh-orders kh-page kh-order-experience bg-shop-bg min-h-screen text-shop-ink">
      <InnerBanner title="Your orders" />

      <div className="container mx-auto max-w-6xl px-5 kh-order-page pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl font-bold text-shop-ink">Order history</h2>
            <p className="text-sm text-shop-muted mt-1">
              Review past purchases, check status, or cancel an eligible order.
            </p>
          </div>
          <Link href="/products" className="kh-pill kh-pill-outline whitespace-nowrap self-start sm:self-auto">
            Keep shopping <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {/* Status Filter Tabs */}
        <div
          className="flex flex-wrap gap-2 mt-2 mb-7 border-b border-shop-line pb-4"
          role="tablist"
          aria-label="Filter orders by status"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            const count = meta.counts[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition border ${
                  active
                    ? "bg-shop-action text-shop-on-action border-shop-action"
                    : "bg-shop-paper text-shop-muted border-shop-line hover:text-shop-ink hover:bg-shop-soft"
                }`}
              >
                {tab.label}{" "}
                <span className="ml-1 opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <ProductGridSkeleton
            count={3}
            label="Loading your orders"
            className="kh-order-grid"
          />
        ) : error ? (
          <div className="kh-order-empty" role="alert">
            <span className="kh-order-empty-symbol">
              <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            </span>
            <h2>Couldn&apos;t load your order history</h2>
            <p>{error}</p>
            <button
              className="kh-pill kh-pill-primary"
              type="button"
              onClick={() => void fetchOrders(page, filter)}
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="kh-order-empty">
            <span className="kh-order-empty-symbol">
              <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
            </span>
            <h2>
              {filter === "all"
                ? "No orders yet"
                : `No ${filter} orders`}
            </h2>
            <p>
              {filter === "all"
                ? "Once you place an order, it will appear here with full details."
                : "Try switching filters to view your other orders."}
            </p>
            {filter === "all" ? (
              <Link href="/products" className="kh-pill kh-pill-primary">
                Explore the catalogue{" "}
                <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                className="kh-pill kh-pill-outline"
                onClick={() => handleFilterChange("all")}
              >
                Show all orders
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-xs font-semibold text-shop-muted">
              Showing {orders.length} of {meta.totalItems}{" "}
              {meta.totalItems === 1 ? "order" : "orders"}
            </p>

            {orders.map((order) => {
              const unitCount = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const eligibleToCancel = canCancelOrder(order.status);
              const isConfirming = confirmCancelId === order.id;

              return (
                <article
                  key={order.id}
                  className="bg-shop-paper border border-shop-line rounded-2xl p-5 sm:p-6 transition hover:border-shop-accent/40"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-shop-line pb-4">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-shop-muted">
                          Order ID
                        </span>
                        <strong className="text-shop-ink font-bold">
                          {order.orderCode}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-shop-muted">
                          Placed on
                        </span>
                        <span className="text-shop-ink font-medium">
                          {sanitizeOrderDate(order.createdAt)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-shop-muted">
                          Deliver to
                        </span>
                        <span className="text-shop-ink font-medium">
                          {order.shippingName}, {order.shippingCity}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-shop-muted">
                          Total ({unitCount} {unitCount === 1 ? "unit" : "units"})
                        </span>
                        <strong className="text-shop-accent font-extrabold">
                          {formatCurrencyINR(order.totalPrice)}
                        </strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${STATUS_BADGE_CLASSES[order.status]}`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-shop-soft text-shop-muted border border-shop-line">
                        {formatPaymentMethod(order.paymentMethod)} ·{" "}
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      </span>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-x-auto pb-1">
                      {order.items.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-2.5 bg-shop-soft border border-shop-line rounded-xl p-2 pr-3 flex-shrink-0"
                        >
                          <div className="w-12 h-12 rounded-lg bg-shop-photo overflow-hidden flex items-center justify-center flex-shrink-0">
                            {item.productThumbnail ? (
                              <Image
                                src={item.productThumbnail}
                                alt={item.productName}
                                width={48}
                                height={48}
                                sizes="48px"
                                className="w-full h-full object-contain p-0.5"
                              />
                            ) : (
                              <i
                                className="fa-solid fa-box text-shop-muted"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="max-w-[160px]">
                            <p className="text-xs font-semibold text-shop-ink truncate">
                              {item.productName}
                            </p>
                            <p className="text-[11px] text-shop-muted">
                              Qty {item.quantity} ·{" "}
                              {formatCurrencyINR(item.subtotal)}
                            </p>
                          </div>
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <span className="text-xs font-semibold text-shop-muted px-2 whitespace-nowrap">
                          +{order.items.length - 4} more
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:flex-shrink-0">
                      {eligibleToCancel && !isConfirming && (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order.id)}
                          className="px-4 py-2 rounded-xl border border-shop-danger/40 text-shop-danger text-sm font-semibold hover:bg-shop-danger/10 transition"
                        >
                          Cancel order
                        </button>
                      )}
                      <Link
                        href={`/order/${encodeURIComponent(order.id)}`}
                        className="px-4 py-2 rounded-xl bg-shop-action text-shop-on-action text-sm font-semibold hover:opacity-90 transition"
                      >
                        View details
                      </Link>
                    </div>
                  </div>

                  {isConfirming && (
                    <div
                      role="alertdialog"
                      aria-label={`Confirm cancellation for order ${order.orderCode}`}
                      className="mt-1 rounded-xl border border-shop-danger/40 bg-shop-danger/10 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <p className="text-sm font-medium text-shop-ink">
                        Cancel order <strong>{order.orderCode}</strong>?
                        {order.paymentStatus === "PAID"
                          ? " Payment status will update to Refunded."
                          : ""}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={() => setConfirmCancelId(null)}
                          className="px-3.5 py-1.5 rounded-lg border border-shop-line bg-shop-paper text-sm font-semibold text-shop-ink hover:bg-shop-soft transition"
                        >
                          Keep order
                        </button>
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={() => void handleCancelOrder(order.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-shop-danger text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                        >
                          {cancellingId === order.id
                            ? "Cancelling..."
                            : "Confirm cancel"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {meta.totalPages > 1 && (
              <nav
                className="flex justify-center items-center gap-2 pt-4"
                aria-label="Order history pagination"
              >
                {Array.from({ length: meta.totalPages }).map((_, idx) => {
                  const pageNumber = idx + 1;
                  const active = meta.page === pageNumber;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={active ? "page" : undefined}
                      className={`w-10 h-10 rounded-full font-semibold text-sm transition ${
                        active
                          ? "bg-shop-action text-shop-on-action shadow-sm"
                          : "bg-shop-paper text-shop-muted border border-shop-line hover:bg-shop-soft"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrder;
