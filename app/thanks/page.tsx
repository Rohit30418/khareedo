import type { Metadata } from "next";
import Link from "@/components/ui/StoreLink";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  formatCurrencyINR,
  formatOrderCode,
  formatPaymentMethod,
  sanitizeOrderDate,
  serializeOrderRecord,
} from "@/lib/order-utils";

export const dynamic = "force-dynamic";

export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  const user = await getCurrentUser();

  let order = null;
  if (user && typeof orderId === "string" && orderId.trim()) {
    const found = await prisma.order.findFirst({
      where: { id: orderId.trim(), userId: user.id },
      include: { items: true },
    });
    if (found) {
      order = serializeOrderRecord(found);
    }
  }

  return (
    <div className="kh-confirmation px-4 py-12">
      <section
        className="kh-confirmation-card max-w-2xl w-full text-left"
        aria-labelledby="kh-thanks-title"
      >
        <div className="flex flex-col items-center text-center">
          <div className="kh-confirmation-icon" aria-hidden="true">
            <i className="fa-solid fa-check" />
          </div>
          <p className="kh-kicker">
            {order ? `ORDER ${order.orderCode}` : "ORDER CONFIRMATION"}
          </p>
          <h1 id="kh-thanks-title">
            {order ? "Thank you for your order" : "You're all set"}
          </h1>
          <p className="max-w-md">
            {order
              ? `We've received your order placed on ${sanitizeOrderDate(order.createdAt)}. You can review or manage it anytime from your orders page.`
              : "Visit your orders page to view all placed orders and delivery details."}
          </p>
        </div>

        {order && (
          <div className="mt-7 space-y-5 border-t border-shop-line pt-6 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="block text-xs text-shop-muted">Order ID</span>
                <strong className="text-shop-ink">{formatOrderCode(order.id)}</strong>
              </div>
              <div>
                <span className="block text-xs text-shop-muted">Status</span>
                <strong className="text-shop-ink">
                  {ORDER_STATUS_LABELS[order.status]}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-shop-muted">Payment</span>
                <strong className="text-shop-ink">
                  {formatPaymentMethod(order.paymentMethod)} ·{" "}
                  {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-shop-muted">Total</span>
                <strong className="text-shop-accent">
                  {formatCurrencyINR(order.totalPrice)}
                </strong>
              </div>
            </div>

            <div className="rounded-xl bg-shop-soft border border-shop-line p-4">
              <span className="block text-xs font-semibold uppercase tracking-wider text-shop-muted mb-1">
                Delivering to
              </span>
              <p className="font-semibold text-shop-ink">{order.shippingName}</p>
              <p className="text-shop-muted">
                {order.shippingAddress}, {order.shippingCity}, {order.shippingState}{" "}
                {order.shippingPincode}, {order.shippingCountry}
              </p>
              <p className="text-shop-muted mt-0.5">{order.shippingPhone}</p>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-shop-muted mb-2">
                Items ({order.items.reduce((sum, item) => sum + item.quantity, 0)})
              </span>
              <ul className="divide-y divide-shop-line rounded-xl border border-shop-line bg-shop-paper">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-shop-ink truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-shop-muted">
                        Qty {item.quantity} × {formatCurrencyINR(item.unitPrice)}
                      </p>
                    </div>
                    <strong className="text-shop-ink whitespace-nowrap">
                      {formatCurrencyINR(item.subtotal)}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          {order ? (
            <Link
              className="kh-pill kh-pill-primary"
              href={`/order/${encodeURIComponent(order.id)}`}
            >
              View order details ↗
            </Link>
          ) : (
            <Link className="kh-pill kh-pill-primary" href="/order">
              View orders ↗
            </Link>
          )}
          <Link className="kh-pill kh-pill-outline" href="/order">
            All orders
          </Link>
          <Link className="kh-pill kh-pill-outline" href="/">
            Continue shopping
          </Link>
        </div>
      </section>
    </div>
  );
}

export const metadata: Metadata = {
  title: "Order confirmed",
  description: "Your Khareedo order confirmation and summary.",
  robots: { index: false, follow: false },
};
