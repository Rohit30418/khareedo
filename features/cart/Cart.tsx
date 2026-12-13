"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import { toast } from "@/lib/toast";
import InnerBanner from "@/common/InnerBanner";
import { CartSkeleton } from "@/components/ui/StorefrontSkeleton";
import { notifyCartUpdated } from "@/app/context/cartContext";

interface CartProduct {
  id: number; // product id
  cartItemId: string;
  title: string;
  thumbnail: string;
  quantity: number;
  unitPrice: number; // computed on the server
}

interface CartMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  subtotal: number;
}

const ITEMS_PER_PAGE = 3;

const Cart = () => {
  const [isCheckOut, setIsCheckOut] = useState(false);
  const [currentItems, setCurrentItems] = useState<CartProduct[]>([]);
  const [meta, setMeta] = useState<CartMeta>({
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalItems: 0,
    totalPages: 1,
    subtotal: 0,
  });
  const [pageNo, setPageNo] = useState(1);
  const [ready, setReady] = useState(false); // first load only
  const [pageLoading, setPageLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null); // delete/update in progress

  const router = useRouter();
  const [navigationPending, startNavigation] = useTransition();

  const userDetails = {
    firstName: "Guest preview",
    lastName: "",
    email: "Not connected",
    address: "Not connected",
  };

  // Fetch ONE page of the cart
  const fetchCart = useCallback(
    async (page: number) => {
      setPageLoading(true);
      try {
        const res = await fetch(
          `/api/cart?page=${page}&limit=${ITEMS_PER_PAGE}`,
          { cache: "no-store" }
        );
        const result = await res.json();

        if (!res.ok) {
          if (res.status === 401) {
            router.replace("/login?callbackUrl=%2Fcart");
            return;
          }
          throw new Error(result.message || "Failed to fetch cart");
        }

        setCurrentItems(result.data || []);
        setMeta(result.meta);

        // server clamped the page (e.g. last item on last page deleted)
        if (result.meta.page !== page) {
          setPageNo(result.meta.page);
        }
      } catch (error) {
        console.error("Cart fetching error:", error);
        toast.error("Unable to load your cart");
      } finally {
        setReady(true);
        setPageLoading(false);
      }
    },
    [router]
  );

  // Refetch whenever the page changes
  useEffect(() => {
    fetchCart(pageNo);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pageNo, fetchCart]);

  async function deleteItem(productId: number) {
    if (busyId !== null) return;

    setBusyId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Failed to delete item");

      notifyCartUpdated();
      toast.success("Item is deleted");
      await fetchCart(pageNo);
    } catch (error) {
      console.error(error);
      toast.error("Could not delete item");
    } finally {
      setBusyId(null);
    }
  }

  async function updateQuantity(productId: number, quantity: number) {
    if (busyId !== null || quantity < 1 || quantity > 99) return;

    setBusyId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Failed to update");

      notifyCartUpdated();
      // refetch so quantity, row total and subtotal all come from the server
      await fetchCart(pageNo);
    } catch (error) {
      console.error(error);
      toast.error("Could not update quantity");
    } finally {
      setBusyId(null);
    }
  }

  // Checkout preview
  const placeOrder = () => {
    setIsCheckOut(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!ready) {
    return <CartSkeleton />;
  }

  // Empty cart
  if (meta.totalItems === 0) {
    return (
      <div className="kh-empty min-h-[60vh] flex flex-col items-center justify-center text-center px-4 text-shop-ink">
        <div className="bg-shop-soft p-8 rounded-full mb-6">
          <i className="fa fa-shopping-basket text-6xl text-shop-accent opacity-50"></i>
        </div>

        <h1 className="text-3xl font-bold mb-2">Your bag is empty</h1>

        <p className="text-shop-muted mb-8 max-w-md">
          Add a product from the catalogue to try the shopping bag.
        </p>

        <Link className="kh-pill kh-pill-primary" href="/">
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
          <span>02 / Details</span>
          <span>→</span>
          <span>03 / Demo checkout</span>
        </p>
      </div>

      <div className="container mx-auto max-w-6xl px-5 pt-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN */}
          <div className="lg:w-2/3">
            {!isCheckOut ? (
              <div
                className={`space-y-6 transition-opacity ${
                  pageLoading ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                <div className="flex justify-between items-end mb-4">
                  <h2 className="text-2xl font-bold text-shop-ink">
                    Cart Items
                    <span className="text-sm font-normal text-shop-muted ml-2">
                      ({meta.totalItems} items)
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
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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
                            Unit Price: {item.unitPrice} ₹
                          </p>
                        </div>

                        {/* Remove (desktop) */}
                        <button
                          onClick={() => deleteItem(item.id)}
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
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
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
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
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
                            {item.unitPrice * item.quantity} ₹
                          </p>

                          {/* Remove (mobile) */}
                          <button
                            onClick={() => deleteItem(item.id)}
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
                        key={ind}
                        onClick={() => setPageNo(ind + 1)}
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
            ) : (
              /* CHECKOUT DETAILS */
              <div className="bg-shop-paper rounded-2xl shadow-lg border border-shop-line overflow-hidden">
                <div className="p-6 border-b border-shop-line bg-shop-soft">
                  <h2 className="text-2xl font-bold flex items-center gap-3 text-shop-ink">
                    <span className="w-8 h-8 rounded-full bg-shop-action text-shop-on-action flex items-center justify-center text-sm">
                      <i className="fas fa-check"></i>
                    </span>
                    Confirm Details — preview
                  </h2>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-xl bg-shop-soft border border-shop-line">
                      <label className="text-xs font-bold text-shop-muted uppercase tracking-wider">
                        Customer
                      </label>
                      <p className="font-semibold text-lg text-shop-ink mt-1">
                        {userDetails.firstName} {userDetails.lastName}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-shop-soft border border-shop-line">
                      <label className="text-xs font-bold text-shop-muted uppercase tracking-wider">
                        Contact Email
                      </label>
                      <p className="font-semibold text-lg text-shop-ink mt-1 break-all">
                        {userDetails.email}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-shop-soft border border-shop-line">
                    <label className="text-xs font-bold text-shop-muted uppercase tracking-wider">
                      Shipping Address
                    </label>
                    <p className="font-semibold text-lg text-shop-ink mt-1 flex items-start gap-2">
                      <i className="fas fa-map-marker-alt text-shop-accent mt-1"></i>
                      {userDetails.address}
                    </p>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setIsCheckOut(false)}
                      className="flex-1 px-6 py-3 rounded-xl border border-shop-line text-shop-ink font-semibold hover:bg-shop-soft transition"
                    >
                      Back to Cart
                    </button>

                    <button
                      onClick={() => {
                        startNavigation(() => router.push("/payment"));
                      }}
                      className="flex-1 px-6 py-3 bg-shop-action text-shop-on-action rounded-xl font-bold hover:opacity-90 hover:shadow-lg transition"
                    >
                      Preview Payment
                    </button>
                  </div>
                </div>
              </div>
            )}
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
                  <span>{meta.subtotal} ₹</span>
                </div>

                <div className="flex justify-between text-shop-muted">
                  <span>Shipping (demo)</span>
                  <span className="text-shop-muted font-medium">
                    Not calculated
                  </span>
                </div>

                <div className="flex justify-between text-shop-muted">
                  <span>Tax (demo)</span>
                  <span className="text-shop-muted">Not calculated</span>
                </div>
              </div>

              <div className="border-t border-dashed border-shop-line pt-4 mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-shop-ink">
                    Items total
                  </span>
                  <span className="font-extrabold text-2xl text-shop-accent">
                    {meta.subtotal} ₹
                  </span>
                </div>

                <p className="text-xs text-shop-muted mt-1 text-right">
                  Item total only. No real tax or shipping quote.
                </p>
              </div>

              {!isCheckOut && (
                <button
                  className="w-full bg-shop-action text-shop-on-action py-4 rounded-xl font-bold text-lg hover:opacity-90 hover:shadow-lg dark:hover:shadow-none transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
                  onClick={placeOrder}
                >
                  Checkout
                  <i className="fas fa-arrow-right text-sm"></i>
                </button>
              )}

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