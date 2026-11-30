"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import InnerBanner from "@/common/InnerBanner";
import { readGuestCart, writeGuestCart } from "@/lib/guest-cart";
import type { CartItem } from "@/types/cart";
import { useState, useEffect } from "react";

const getCartPrice = (item: CartItem) => {
  const base = Math.floor(Number(item?.price || 0) * 85);
  return Math.floor(base * (1 - Number(item?.discountPercentage || 0) / 100));
};

const Cart = () => {
  const [isCheckOut, setIsCheckOut] = useState(false);
  const userDetails = { firstName: "Guest preview", lastName: "", email: "Not connected", address: "Not connected" };
  const [copyCartItems, setCopyCartItems] = useState<CartItem[]>([]);
  const [pageNo, setPageNo] = useState(1);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const refresh = () => setCopyCartItems(readGuestCart());
    refresh();
    setReady(true);
    window.addEventListener("storage", refresh);
    window.addEventListener("khareedo:cart-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("khareedo:cart-updated", refresh);
    };
  }, []);

  const placeOrder = () => {
    setIsCheckOut(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalPrice = copyCartItems.reduce(
    (acc, item) => acc + getCartPrice(item) * Number(item.quantity || 1),
    0
  );

  const deleteCartItem = (cartItemId: string | undefined) => {
    if (!cartItemId) return;
    try {
      const updated = copyCartItems.filter(item => (item.tempid || item.id) !== cartItemId);
      writeGuestCart(updated);
      setCopyCartItems(updated);
      setPageNo(page => Math.min(page, Math.max(1, Math.ceil(updated.length / 3))));
      toast.success("Item removed from cart");
    } catch { toast.error("Could not update your cart"); }
  };
  const updateCartItemQuantity = (cartItemId: string | undefined, newQuantity: number) => {
    if (!cartItemId || newQuantity < 1 || newQuantity > 5) return;
    try {
      const updated = copyCartItems.map(item => (item.tempid || item.id) === cartItemId || item.id === cartItemId ? { ...item, quantity: newQuantity } : item);
      writeGuestCart(updated); setCopyCartItems(updated);
    } catch { toast.error("Could not update your cart"); }
  };

  const itemsPerPage = 3;
  const TotalPages = Math.ceil(copyCartItems.length / itemsPerPage);

  if (!ready) return <div className="kh-empty" role="status"><p>Loading your shopping bag…</p></div>;

  // --- EMPTY STATE UI ---
  if (copyCartItems.length === 0) {
    return (
      <div className="kh-empty min-h-[60vh] flex flex-col items-center justify-center text-center px-4 dark:text-white">
        <div className="bg-orange-50 dark:bg-gray-800 p-8 rounded-full mb-6 animate-pulse">
          <i className="fa fa-shopping-basket text-6xl text-brandOrange opacity-50"></i>
        </div>
        <h1 className="text-3xl font-bold mb-2">Your bag is empty</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
          Add a product from the catalogue to try the shopping bag.
        </p>
        <Link
          className="kh-pill kh-pill-primary"
          href="/"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="kh-cart kh-page bg-gray-50 dark:bg-gray-900 min-h-screen pb-20">
      <InnerBanner title="Your bag" />
      <div className="container mx-auto max-w-6xl px-5 pt-5">
        <p className="kh-checkout-steps"><strong>01 / Shopping bag</strong><span>→</span><span>02 / Details</span><span>→</span><span>03 / Demo checkout</span></p>
      </div>

      <div className="container mx-auto max-w-6xl px-5 pt-16 ">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: Cart Items or Checkout Details */}
          <div className="lg:w-2/3">
            {!isCheckOut ? (
              <div className="space-y-6">
                <div className="flex justify-between items-end mb-4">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Cart Items <span className="text-sm font-normal text-gray-500 ml-2">({copyCartItems.length} items)</span>
                  </h2>
                </div>

                {copyCartItems
                  .slice((pageNo - 1) * itemsPerPage, pageNo * itemsPerPage)
                  .map((item) => (
                    <div
                      key={item.id || item.tempid}
                      className="kh-cart-row group bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all duration-300 flex flex-col sm:flex-row items-center gap-6"
                    >
                      {/* Image */}
                      <div className="w-full sm:w-32 h-32 flex-shrink-0 bg-gray-100 rounded-xl overflow-hidden relative">
                        <Image width={128} height={128} sizes="128px"
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 w-full flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-lg text-gray-800 dark:text-white line-clamp-1">
                              {item.title}
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                              Unit Price: {getCartPrice(item)} ₹
                            </p>
                          </div>
                          
                          {/* Remove Button (Desktop) */}
                          <button
                            onClick={() => deleteCartItem(item.tempid || item.id)}
                            className="hidden sm:block text-gray-400 hover:text-brandOrange transition p-2"
                            title="Remove Item" aria-label={`Remove ${item.title}`}
                          >
                            <i className="fa fa-trash-alt text-lg"></i>
                          </button>
                        </div>

                        <div className="flex justify-between items-end mt-4">
                          {/* Quantity Controls */}
                          <div className="flex items-center bg-gray-50 dark:bg-gray-700 rounded-lg p-1 border dark:border-gray-600">
                            <button
                              className="w-8 h-8 flex items-center justify-center rounded-md bg-white dark:bg-gray-600 shadow-sm text-gray-600 dark:text-white hover:bg-gray-100 disabled:opacity-50 transition"
                              aria-label={`Decrease quantity of ${item.title}`} onClick={() => updateCartItemQuantity(item.tempid || item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button>
                            <span className="w-10 text-center font-semibold text-gray-800 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              className="w-8 h-8 flex items-center justify-center rounded-md bg-white dark:bg-gray-600 shadow-sm text-gray-600 dark:text-white hover:bg-gray-100 disabled:opacity-50 transition"
                              aria-label={`Increase quantity of ${item.title}`} onClick={() => updateCartItemQuantity(item.tempid || item.id, item.quantity + 1)}
                              disabled={item.quantity >= 5}
                            >
                              +
                            </button>
                          </div>

                          {/* Price & Remove Mobile */}
                          <div className="text-right">
                             <p className="font-bold text-xl text-brandOrange">
                              {getCartPrice(item) * Number(item.quantity || 1)} ₹
                            </p>
                            <button
                              onClick={() => deleteCartItem(item.tempid || item.id)}
                              className="sm:hidden text-xs text-red-500 mt-2 underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                {/* Pagination */}
                {TotalPages > 1 && (
                  <div className="flex justify-center items-center mt-8 gap-2">
                    {Array.from({ length: TotalPages }).map((_, ind) => (
                      <button
                        key={ind}
                        onClick={() => setPageNo(ind + 1)}
                        className={`w-10 h-10 rounded-full font-medium transition-all duration-200 ${
                          pageNo === ind + 1
                            ? "bg-brandOrange text-white shadow-lg shadow-orange-200"
                            : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border dark:border-gray-600"
                        }`}
                      >
                        {ind + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // CHECKOUT DETAILS VIEW
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white">
                    <span className="w-8 h-8 rounded-full bg-brandOrange text-white flex items-center justify-center text-sm">
                        <i className="fas fa-check"></i>
                    </span>
                    Confirm Details — preview
                  </h2>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Info Row 1 */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/30 border dark:border-gray-700">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</label>
                        <p className="font-semibold text-lg text-gray-800 dark:text-white mt-1">
                             {userDetails?.firstName} {userDetails?.lastName}
                        </p>
                    </div>
                    <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/30 border dark:border-gray-700">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact Email</label>
                        <p className="font-semibold text-lg text-gray-800 dark:text-white mt-1 break-all">
                             {userDetails?.email}
                        </p>
                    </div>
                  </div>

                  {/* Info Row 2 */}
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/30 border dark:border-gray-700">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Shipping Address</label>
                       <p className="font-semibold text-lg text-gray-800 dark:text-white mt-1 flex items-start gap-2">
                           <i className="fas fa-map-marker-alt text-brandOrange mt-1"></i>
                           {userDetails?.address}
                       </p>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setIsCheckOut(false)}
                      className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    >
                      Back to Cart
                    </button>
                    <button
                      onClick={() => {
                        router.push("/payment");
                      }}
                      className="flex-1 px-6 py-3 bg-brandOrange text-white rounded-xl font-bold hover:opacity-90 hover:shadow-lg transition shadow-orange-200"
                    >
                      Preview Payment
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Order Summary Sticky Card */}
          <div className="lg:w-1/3">
            <div className="kh-cart-summary sticky top-24 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-6">
              <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-4">
                Order Summary
              </h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>{totalPrice} ₹</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Shipping (demo)</span>
                  <span className="text-gray-500 font-medium">Not calculated</span>
                </div>
                 <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Tax (demo)</span>
                  <span className="text-gray-500">Not calculated</span>
                </div>
              </div>

              <div className="border-t border-dashed dark:border-gray-600 pt-4 mb-8">
                <div className="flex justify-between items-center">
                    <span className="font-bold text-lg text-gray-800 dark:text-white">Items total</span>
                    <span className="font-extrabold text-2xl text-brandOrange">{totalPrice} ₹</span>
                </div>
                <p className="text-xs text-gray-400 mt-1 text-right">Item total only. No real tax or shipping quote.</p>
              </div>

              {!isCheckOut && (
                <button
                  className="w-full bg-brandOrange text-white py-4 rounded-xl font-bold text-lg hover:bg-[#be80f4] hover:shadow-lg  dark:hover:shadow-none transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
                  onClick={placeOrder}
                >
                  Checkout <i className="fas fa-arrow-right text-sm"></i>
                </button>
              )}
              
              <div className="mt-6 flex items-center justify-center gap-4 text-gray-400 text-2xl">
                  <i className="fab fa-cc-visa hover:text-blue-900 transition"></i>
                  <i className="fab fa-cc-mastercard hover:text-red-600 transition"></i>
                  <i className="fab fa-cc-paypal hover:text-blue-500 transition"></i>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cart;