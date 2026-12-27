"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import { toast } from "@/lib/toast";
import InnerBanner from "@/common/InnerBanner";
import { CartSkeleton } from "@/components/ui/StorefrontSkeleton";
import { notifyCartUpdated } from "@/app/context/cartContext";
import { readGuestCart, writeGuestCart } from "@/lib/guest-cart";
import { displayPrice } from "@/utils/catalog";
import { formatCurrencyINR } from "@/lib/order-utils";

interface CartProduct {
  id: number; // product id
  cartItemId: string;
  title: string;
  thumbnail: string;
  quantity: number;
  unitPrice: number;
}

interface CartMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  subtotal: number;
}

const ITEMS_PER_PAGE = 3;

function buildGuestCartView(page: number): { items: CartProduct[]; meta: CartMeta } {
  const guestItems = readGuestCart();
  const mapped: CartProduct[] = guestItems.map((item) => ({
    id: item.itemId,
    cartItemId: item.tempid || `guest-${item.itemId}`,
    title: item.title,
    thumbnail: item.thumbnail,
    quantity: item.quantity,
    unitPrice: displayPrice(item),
  }));

  const totalItems = mapped.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const subtotal = mapped.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return {
    items: mapped.slice(start, start + ITEMS_PER_PAGE),
    meta: {
      page: safePage,
      limit: ITEMS_PER_PAGE,
      totalItems,
      totalPages,
      subtotal,
    },
  };
}

const Cart = ({ isLoggedIn = false }: { isLoggedIn?: boolean }) => {
  const [signedIn, setSignedIn] = useState(isLoggedIn);
  const [currentItems, setCurrentItems] = useState<CartProduct[]>([]);
  const [meta, setMeta] = useState<CartMeta>({
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalItems: 0,
    totalPages: 1,
    subtotal: 0,
  });
  const [pageNo, setPageNo] = useState(1);
  const [ready, setReady] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const syncedGuestRef = useRef(false);

  const router = useRouter();
  const [navigationPending, startNavigation] = useTransition();

  const applyGuestCart = useCallback((page: number) => {
    const view = buildGuestCartView(page);
    setCurrentItems(view.items);
    setMeta(view.meta);
    if (view.meta.page !== page) {
      setPageNo(view.meta.page);
    }
    setReady(true);
    setPageLoading(false);
  }, []);

  const fetchServerCart = useCallback(
    async (page: number) => {
      const res = await fetch(`/api/cart?page=${page}&limit=${ITEMS_PER_PAGE}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setSignedIn(false);
        applyGuestCart(page);
        return;
      }
      const result = await res.json().catch(() => null);
      if (!res.ok || !result) {
        throw new Error(result?.message || "Failed to fetch cart");
      }

      setCurrentItems(result.data || []);
      setMeta(result.meta);
      if (result.meta.page !== page) {
        setPageNo(result.meta.page);
      }
    },
    [applyGuestCart]
  );

  // Sync guest bag on sign-in, then load the active page (async inside effect to avoid cascading sync renders)
  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!signedIn) {
        if (!active) return;
        applyGuestCart(pageNo);
        return;
      }

      try {
        if (!syncedGuestRef.current) {
          const guestItems = readGuestCart();
          if (guestItems.length > 0) {
            const settled = await Promise.allSettled(
              guestItems.map(async (item) => {
                const res = await fetch("/api/cart", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    productId: item.itemId,
                    quantity: item.quantity,
                    mode: "increment",
                  }),
                });
                return res.ok ? (item.tempid ?? `guest-${item.itemId}`) : null;
              })
            );
            const syncedKeys = new Set(
              settled
                .filter(
                  (result): result is PromiseFulfilledResult<string> =>
                    result.status === "fulfilled" && result.value !== null
                )
                .map((result) => result.value)
            );
            if (syncedKeys.size > 0) {
              const remaining = readGuestCart().filter(
                (item) => !syncedKeys.has(item.tempid ?? `guest-${item.itemId}`)
              );
              writeGuestCart(remaining);
            }
            if (!active) return;
            if (syncedKeys.size < guestItems.length) {
              toast.error("Some guest bag items couldn't be synced yet");
            }
          }
          syncedGuestRef.current = true;
        }

        await fetchServerCart(pageNo);
      } catch (error) {
        if (!active) return;
        console.error("Cart fetching error:", error);
        toast.error("Unable to load your cart");
      } finally {
        if (active) {
          setReady(true);
          setPageLoading(false);
        }
      }
    };

    void load();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      active = false;
    };
  }, [pageNo, signedIn, applyGuestCart, fetchServerCart]);

  async function deleteItem(productId: number) {
    if (busyId !== null) return;
    setBusyId(productId);

    try {
      if (!signedIn) {
        const remaining = readGuestCart().filter((item) => item.itemId !== productId);
        writeGuestCart(remaining);
        toast.success("Item removed");
        applyGuestCart(pageNo);
        return;
      }

      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok) throw new Error(result?.message || "Failed to delete item");

      notifyCartUpdated();
      toast.success("Item removed");
      setPageLoading(true);
      await fetchServerCart(pageNo);
    } catch (error) {
      console.error(error);
      toast.error("Could not delete item");
    } finally {
      setBusyId(null);
      setPageLoading(false);
    }
  }

  async function updateQuantity(productId: number, quantity: number) {
    if (busyId !== null || quantity < 1 || quantity > 99) return;
    setBusyId(productId);

    try {
      if (!signedIn) {
        const nextItems = readGuestCart().map((item) =>
          item.itemId === productId ? { ...item, quantity } : item
        );
        writeGuestCart(nextItems);
        applyGuestCart(pageNo);
        return;
      }

      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok) throw new Error(result?.message || "Failed to update");

      notifyCartUpdated();
      setPageLoading(true);
      await fetchServerCart(pageNo);
    } catch (error) {
      console.error(error);
      toast.error("Could not update quantity");
    } finally {
      setBusyId(null);
      setPageLoading(false);
    }
  }

  const proceedToCheckout = () => {
    const destination = signedIn ? "/payment" : "/login?callbackUrl=%2Fcart";
    startNavigation(() => router.push(destination));
  };

  if (!ready) {
    return <CartSkeleton />;
  }

  if (meta.totalItems === 0) {
    return (
      <div className="kh-empty min-h-[60vh] flex flex-col items-center justify-center text-center px-4 text-shop-ink">
        <div className="bg-shop-soft p-8 rounded-full mb-6">
          <i className="fa fa-shopping-basket text-6xl text-shop-accent opacity-50"></i>
        </div>

        <h1 className="text-3xl font-bold mb-2">Your bag is empty</h1>

        <p className="text-shop-muted mb-8 max-w-md">
          Add a product from the catalogue to start shopping.
        </p>

        <Link className="kh-pill kh-pill-primary" href="/products">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="kh-cart kh-page bg-shop-bg min-h-screen pb-20">
      {navigationPending && (
        <span hidden className="kh-navigation-pending" aria-hidden="true" />
      )}

      <InnerBanner title="Your bag" />

      <div className="container mx-auto max-w-6xl px-5 pt-5">
        <p className="kh-checkout-steps">
          <strong>01 / Shopping bag</strong>
          <span>→</span>
          <span>02 / Checkout</span>
          <span>→</span>
          <span>03 / Confirmation</span>
        </p>
      </div>

      <div className="container mx-auto max-w-6xl px-5 pt-10">
        {!signedIn && (
          <div className="mb-6 rounded-2xl border border-shop-line bg-shop-paper p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-shop-muted">
              Your bag is saved in this browser. Sign in to sync it with your
              account and continue to checkout.
            </p>
            <Link
              href="/login?callbackUrl=%2Fcart"
              className="kh-pill kh-pill-outline text-sm whitespace-nowrap"
            >
              Sign in
            </Link>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN */}
          <div className="lg:w-2/3">
            <div
              className={`space-y-6 transition-opacity ${
                pageLoading ? "opacity-60 pointer-events-none" : ""
              }`}
            >
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold text-shop-ink">
                  Cart Items
                  <span className="text-sm font-normal text-shop-muted ml-2">
                    ({meta.totalItems} {meta.totalItems === 1 ? "item" : "items"})
                  </span>
                </h2>
              </div>

              {currentItems.map((item) => (
                <div
                  key={item.cartItemId}
                  className="kh-cart-row group bg-shop-paper rounded-2xl p-4 shadow-sm hover:shadow-md border border-shop-line transition-all duration-300 flex flex-col sm:flex-row items-center gap-6"
                >
                  {/* Product Image */}
                  <div className="w-full sm:w-32 h-32 flex-shrink-0 bg-shop-photo rounded-xl overflow-hidden relative">
                    <Image
                      width={128}
                      height={128}
                      sizes="128px"
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 w-full flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-shop-ink line-clamp-1">
                          {item.title}
                        </h3>

                        <p className="text-shop-muted text-sm mt-1">
                          Unit Price: {formatCurrencyINR(item.unitPrice)}
                        </p>
                      </div>

                      {/* Remove (desktop) */}
                      <button
                        type="button"
                        onClick={() => void deleteItem(item.id)}
                        disabled={busyId !== null}
                        className="hidden sm:block text-shop-muted hover:text-shop-danger disabled:opacity-40 disabled:cursor-not-allowed p-2 transition"
                        title="Remove item"
                        aria-label={`Remove ${item.title}`}
                      >
                        <i className="fa fa-trash-alt text-lg"></i>
                      </button>
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      {/* Quantity */}
                      <div className="flex items-center bg-shop-soft rounded-lg p-1 border border-shop-line">
                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || busyId !== null}
                          className="w-10 h-10 flex items-center justify-center rounded-md bg-shop-paper shadow-sm text-shop-ink disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          -
                        </button>

                        <span className="w-10 text-center font-semibold text-shop-ink">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= 99 || busyId !== null}
                          className="w-10 h-10 flex items-center justify-center rounded-md bg-shop-paper shadow-sm text-shop-ink disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          +
                        </button>
                      </div>

                      {/* Row total */}
                      <div className="text-right">
                        <p className="font-bold text-xl text-shop-accent">
                          {formatCurrencyINR(item.unitPrice * item.quantity)}
                        </p>

                        {/* Remove (mobile) */}
                        <button
                          type="button"
                          onClick={() => void deleteItem(item.id)}
                          disabled={busyId !== null}
                          className="sm:hidden text-xs text-shop-danger mt-2 underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="flex justify-center items-center mt-8 gap-2">
                  {Array.from({ length: meta.totalPages }).map((_, ind) => (
                    <button
                      type="button"
                      key={ind}
                      onClick={() => {
                        setPageLoading(true);
                        setPageNo(ind + 1);
                      }}
                      className={`w-10 h-10 rounded-full font-medium transition-all duration-200 ${
                        meta.page === ind + 1
                          ? "bg-shop-action text-shop-on-action shadow-lg"
                          : "bg-shop-paper text-shop-muted hover:bg-shop-soft border border-shop-line"
                      }`}
                    >
                      {ind + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY */}
          <div className="lg:w-1/3">
            <div className="kh-cart-summary sticky top-24 bg-shop-paper rounded-2xl shadow-xl border border-shop-line p-6">
              <h2 className="text-xl font-bold mb-6 text-shop-ink border-b border-shop-line pb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-shop-muted">
                  <span>Subtotal</span>
                  <span>{formatCurrencyINR(meta.subtotal)}</span>
                </div>

                <div className="flex justify-between text-shop-muted">
                  <span>Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    Free
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-shop-line pt-4 mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-shop-ink">
                    Items total
                  </span>
                  <span className="font-extrabold text-2xl text-shop-accent">
                    {formatCurrencyINR(meta.subtotal)}
                  </span>
                </div>

                <p className="text-xs text-shop-muted mt-1 text-right">
                  {signedIn
                    ? "Confirm shipping address and payment method on the next step."
                    : "Sign in to place your order and save your shipping address."}
                </p>
              </div>

              <button
                type="button"
                className="w-full bg-shop-action text-shop-on-action py-4 rounded-xl font-bold text-lg hover:opacity-90 hover:shadow-lg dark:hover:shadow-none transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
                onClick={proceedToCheckout}
              >
                {signedIn ? "Proceed to checkout" : "Sign in to checkout"}
                <i className="fas fa-arrow-right text-sm"></i>
              </button>

              <div className="mt-6 flex items-center justify-center gap-4 text-shop-muted text-2xl">
                <i className="fab fa-cc-visa hover:text-shop-accent transition"></i>
                <i className="fab fa-cc-mastercard hover:text-shop-accent transition"></i>
                <i className="fab fa-cc-paypal hover:text-shop-accent transition"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;