"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import InnerBanner from "@/common/InnerBanner";
import { CheckoutSkeleton } from "@/components/ui/StorefrontSkeleton";
import { notifyCartUpdated, useCart } from "@/app/context/cartContext";
import { toast } from "@/lib/toast";
import {
  formatCurrencyINR,
  type PaymentMethod,
} from "@/lib/order-utils";
import { useIsHydrated } from "@/hooks/useIsHydrated";

export interface CheckoutAddress {
  id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface CheckoutProfile {
  name: string;
  email: string;
  phone: string;
  addresses: CheckoutAddress[];
}

interface CheckoutCartItem {
  id: number;
  cartItemId: string;
  title: string;
  thumbnail: string;
  quantity: number;
  unitPrice: number;
}

const PAYMENT_OPTIONS: ReadonlyArray<{
  value: PaymentMethod;
  title: string;
  description: string;
  icon: string;
}> = [
  {
    value: "COD",
    title: "Cash on delivery",
    description: "Pay when your order arrives at your doorstep.",
    icon: "fa-solid fa-money-bill-wave",
  },
  {
    value: "UPI",
    title: "UPI",
    description: "Instant demo confirmation — no UPI ID required.",
    icon: "fa-solid fa-mobile-screen-button",
  },
  {
    value: "CARD",
    title: "Card",
    description: "Instant demo confirmation — no card details required.",
    icon: "fa-regular fa-credit-card",
  },
];

type FieldErrors = Partial<
  Record<
    | "shippingName"
    | "shippingPhone"
    | "shippingAddress"
    | "shippingCity"
    | "shippingState"
    | "shippingPincode"
    | "shippingCountry",
    string
  >
>;

export default function Payment({
  initialProfile,
}: {
  initialProfile: CheckoutProfile;
}) {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const { resetCartCount } = useCart();

  const defaultAddress = useMemo(() => {
    if (!initialProfile.addresses.length) return null;
    return (
      initialProfile.addresses.find((addr) => addr.isDefault) ??
      initialProfile.addresses[0]
    );
  }, [initialProfile.addresses]);

  const [items, setItems] = useState<CheckoutCartItem[] | null>(null);
  const [subtotal, setSubtotal] = useState<number>(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">(
    defaultAddress ? defaultAddress.id : "new"
  );
  const [shippingName, setShippingName] = useState(initialProfile.name || "");
  const [shippingPhone, setShippingPhone] = useState(initialProfile.phone || "");
  const [shippingAddress, setShippingAddress] = useState(
    defaultAddress?.address || ""
  );
  const [shippingCity, setShippingCity] = useState(defaultAddress?.city || "");
  const [shippingState, setShippingState] = useState(
    defaultAddress?.state || ""
  );
  const [shippingPincode, setShippingPincode] = useState(
    defaultAddress?.postalCode || ""
  );
  const [shippingCountry, setShippingCountry] = useState(
    defaultAddress?.country || "India"
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [saveAddress, setSaveAddress] = useState(
    initialProfile.addresses.length === 0
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadServerCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart?page=1&limit=50", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login?callbackUrl=%2Fpayment");
        return;
      }
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Could not load your shopping bag");
      }
      setLoadError(null);
      setItems(Array.isArray(payload.data) ? payload.data : []);
      setSubtotal(Number(payload.meta?.subtotal ?? 0));
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load your shopping bag"
      );
      setItems([]);
    }
  }, [router]);

  const fetchServerCart = useCallback(async () => {
    setLoadError(null);
    await loadServerCart();
  }, [loadServerCart]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const res = await fetch("/api/cart?page=1&limit=50", { cache: "no-store" });
        if (!active) return;
        if (res.status === 401) {
          router.replace("/login?callbackUrl=%2Fpayment");
          return;
        }
        const payload = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || "Could not load your shopping bag");
        }
        setLoadError(null);
        setItems(Array.isArray(payload.data) ? payload.data : []);
        setSubtotal(Number(payload.meta?.subtotal ?? 0));
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load your shopping bag"
        );
        setItems([]);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [router]);

  const selectSavedAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    setFieldErrors({});
    if (addressId === "new") {
      setShippingAddress("");
      setShippingCity("");
      setShippingState("");
      setShippingPincode("");
      setShippingCountry("India");
      setSaveAddress(true);
      return;
    }
    const found = initialProfile.addresses.find((a) => a.id === addressId);
    if (!found) return;
    setShippingAddress(found.address);
    setShippingCity(found.city);
    setShippingState(found.state);
    setShippingPincode(found.postalCode);
    setShippingCountry(found.country || "India");
    setSaveAddress(false);
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    setSubmitError(null);
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (shippingName.trim().length < 2) {
      errors.shippingName = "Enter the recipient's full name";
    }
    const normalizedPhone = shippingPhone.replace(/[\s()-]/g, "");
    if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
      errors.shippingPhone = "Enter a valid phone number (7 to 15 digits)";
    }
    if (shippingAddress.trim().length < 5) {
      errors.shippingAddress = "Enter your complete street address";
    }
    if (shippingCity.trim().length < 2) {
      errors.shippingCity = "Enter your city";
    }
    if (shippingState.trim().length < 2) {
      errors.shippingState = "Enter your state or region";
    }
    if (
      shippingPincode.trim().length < 3 ||
      !/^[a-zA-Z0-9\s-]+$/.test(shippingPincode.trim())
    ) {
      errors.shippingPincode = "Enter a valid postal or PIN code";
    }
    if (shippingCountry.trim().length < 2) {
      errors.shippingCountry = "Enter your country";
    }
    return errors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !items?.length) return;

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the highlighted shipping fields.");
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingName,
          shippingPhone,
          shippingAddress,
          shippingCity,
          shippingState,
          shippingPincode,
          shippingCountry,
          paymentMethod,
          saveAddress,
        }),
      });

      if (res.status === 401) {
        router.replace("/login?callbackUrl=%2Fpayment");
        return;
      }

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        if (payload?.errors && typeof payload.errors === "object") {
          const serverErrors: FieldErrors = {};
          for (const [key, list] of Object.entries(payload.errors)) {
            if (Array.isArray(list) && typeof list[0] === "string") {
              serverErrors[key as keyof FieldErrors] = list[0];
            }
          }
          setFieldErrors(serverErrors);
        }
        throw new Error(payload?.message || "Could not place your order");
      }

      resetCartCount();
      notifyCartUpdated();
      toast.success("Order placed successfully");
      const orderId = String(payload.data?.id || "");
      router.push(
        orderId
          ? `/thanks?orderId=${encodeURIComponent(orderId)}`
          : "/thanks"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not place your order";
      setSubmitError(message);
      toast.error(message);
      setSubmitting(false);
    }
  };

  const totalUnits = useMemo(
    () => (items ?? []).reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <div className="kh-page bg-shop-bg min-h-screen pb-20 text-shop-ink">
      <InnerBanner title="Checkout" />

      <div className="container mx-auto max-w-6xl px-5 pt-5">
        <p className="kh-checkout-steps">
          <Link href="/cart" className="hover:text-shop-accent transition">
            01 / Shopping bag
          </Link>
          <span>→</span>
          <strong>02 / Checkout</strong>
          <span>→</span>
          <span>03 / Confirmation</span>
        </p>
      </div>

      <div className="container mx-auto max-w-6xl px-5 pt-10">
        {items === null ? (
          <CheckoutSkeleton />
        ) : loadError ? (
          <div className="kh-order-empty" role="alert">
            <span className="kh-order-empty-symbol">
              <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            </span>
            <h2>Unable to load checkout</h2>
            <p>{loadError}</p>
            <button
              type="button"
              className="kh-pill kh-pill-primary"
              onClick={() => void fetchServerCart()}
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="kh-order-empty">
            <span className="kh-order-empty-symbol">
              <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
            </span>
            <h2>Your shopping bag is empty</h2>
            <p>Add items to your bag before proceeding to checkout.</p>
            <Link href="/products" className="kh-pill kh-pill-primary">
              Browse products
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* LEFT: Shipping & Payment */}
            <div className="lg:col-span-7 space-y-6">
              <section
                className="bg-shop-paper rounded-2xl border border-shop-line p-6 sm:p-7"
                aria-labelledby="checkout-shipping-heading"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                  <h2
                    id="checkout-shipping-heading"
                    className="text-xl font-bold text-shop-ink"
                  >
                    Shipping details
                  </h2>
                  <span className="text-xs text-shop-muted">
                    Signed in as {initialProfile.email}
                  </span>
                </div>

                {initialProfile.addresses.length > 0 && (
                  <div className="mb-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-shop-muted mb-2.5">
                      Saved addresses
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {initialProfile.addresses.map((addr) => {
                        const active = selectedAddressId === addr.id;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => selectSavedAddress(addr.id)}
                            className={`text-left p-3.5 rounded-xl border transition ${
                              active
                                ? "border-shop-accent bg-shop-soft"
                                : "border-shop-line bg-shop-paper hover:bg-shop-soft"
                            }`}
                          >
                            <span className="block text-sm font-semibold text-shop-ink truncate">
                              {addr.address}
                            </span>
                            <span className="block text-xs text-shop-muted mt-0.5">
                              {addr.city}
                              {addr.state ? `, ${addr.state}` : ""}{" "}
                              {addr.postalCode}
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => selectSavedAddress("new")}
                        className={`text-left p-3.5 rounded-xl border border-dashed transition flex items-center gap-2 ${
                          selectedAddressId === "new"
                            ? "border-shop-accent bg-shop-soft text-shop-accent"
                            : "border-shop-line text-shop-muted hover:text-shop-ink"
                        }`}
                      >
                        <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
                        <span className="text-sm font-semibold">
                          Use a new address
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="shippingName"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="shippingName"
                      name="shippingName"
                      type="text"
                      autoComplete="name"
                      required
                      value={shippingName}
                      onChange={(e) => {
                        setShippingName(e.target.value);
                        clearFieldError("shippingName");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingName)}
                    />
                    {fieldErrors.shippingName && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shippingPhone"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      Phone number
                    </label>
                    <input
                      id="shippingPhone"
                      name="shippingPhone"
                      type="tel"
                      autoComplete="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={shippingPhone}
                      onChange={(e) => {
                        setShippingPhone(e.target.value);
                        clearFieldError("shippingPhone");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingPhone)}
                    />
                    {fieldErrors.shippingPhone && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingPhone}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="shippingAddress"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      Street address
                    </label>
                    <input
                      id="shippingAddress"
                      name="shippingAddress"
                      type="text"
                      autoComplete="street-address"
                      required
                      placeholder="House / flat, building, street, landmark"
                      value={shippingAddress}
                      onChange={(e) => {
                        setShippingAddress(e.target.value);
                        clearFieldError("shippingAddress");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingAddress)}
                    />
                    {fieldErrors.shippingAddress && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingAddress}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shippingCity"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      City
                    </label>
                    <input
                      id="shippingCity"
                      name="shippingCity"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={shippingCity}
                      onChange={(e) => {
                        setShippingCity(e.target.value);
                        clearFieldError("shippingCity");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingCity)}
                    />
                    {fieldErrors.shippingCity && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingCity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shippingState"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      State / Region
                    </label>
                    <input
                      id="shippingState"
                      name="shippingState"
                      type="text"
                      autoComplete="address-level1"
                      required
                      value={shippingState}
                      onChange={(e) => {
                        setShippingState(e.target.value);
                        clearFieldError("shippingState");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingState)}
                    />
                    {fieldErrors.shippingState && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingState}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shippingPincode"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      PIN / Postal code
                    </label>
                    <input
                      id="shippingPincode"
                      name="shippingPincode"
                      type="text"
                      autoComplete="postal-code"
                      required
                      value={shippingPincode}
                      onChange={(e) => {
                        setShippingPincode(e.target.value);
                        clearFieldError("shippingPincode");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingPincode)}
                    />
                    {fieldErrors.shippingPincode && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingPincode}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shippingCountry"
                      className="block text-sm font-medium text-shop-ink mb-1.5"
                    >
                      Country
                    </label>
                    <input
                      id="shippingCountry"
                      name="shippingCountry"
                      type="text"
                      autoComplete="country-name"
                      required
                      value={shippingCountry}
                      onChange={(e) => {
                        setShippingCountry(e.target.value);
                        clearFieldError("shippingCountry");
                      }}
                      className="w-full min-h-[46px] rounded-xl border border-shop-line bg-shop-bg px-3.5 text-sm text-shop-ink focus:outline-none focus:ring-2 focus:ring-shop-accent"
                      aria-invalid={Boolean(fieldErrors.shippingCountry)}
                    />
                    {fieldErrors.shippingCountry && (
                      <p className="mt-1 text-xs text-shop-danger" role="alert">
                        {fieldErrors.shippingCountry}
                      </p>
                    )}
                  </div>
                </div>

                {selectedAddressId === "new" && (
                  <label className="mt-4 inline-flex items-center gap-2.5 text-sm text-shop-muted cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="w-4 h-4 rounded accent-shop-accent"
                    />
                    Save this address for future orders
                  </label>
                )}
              </section>

              <section
                className="bg-shop-paper rounded-2xl border border-shop-line p-6 sm:p-7"
                aria-labelledby="checkout-payment-heading"
              >
                <h2
                  id="checkout-payment-heading"
                  className="text-xl font-bold text-shop-ink mb-1"
                >
                  Payment method
                </h2>
                <p className="text-xs text-shop-muted mb-5">
                  Demo checkout: no real card or UPI credentials are collected or charged.
                </p>

                <fieldset className="space-y-3">
                  <legend className="sr-only">Choose a payment method</legend>
                  {PAYMENT_OPTIONS.map((option) => {
                    const selected = paymentMethod === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition ${
                          selected
                            ? "border-shop-accent bg-shop-soft"
                            : "border-shop-line bg-shop-paper hover:bg-shop-soft"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.value}
                          checked={selected}
                          onChange={() => setPaymentMethod(option.value)}
                          className="mt-1 w-4 h-4 accent-shop-accent"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="flex items-center gap-2 font-semibold text-sm text-shop-ink">
                            <i className={`${option.icon} text-shop-accent`} aria-hidden="true" />
                            {option.title}
                          </span>
                          <span className="block text-xs text-shop-muted mt-0.5">
                            {option.description}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </fieldset>
              </section>
            </div>

            {/* RIGHT: Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-shop-paper rounded-2xl border border-shop-line p-6 sm:p-7 shadow-sm">
              <div className="flex items-center justify-between border-b border-shop-line pb-4 mb-5">
                <h2 className="text-xl font-bold text-shop-ink">Order summary</h2>
                <span className="text-xs font-semibold text-shop-muted">
                  {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                </span>
              </div>

              <ul className="space-y-4 max-h-[340px] overflow-y-auto pr-1 mb-6">
                {items.map((item) => (
                  <li key={item.cartItemId} className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-xl bg-shop-photo border border-shop-line overflow-hidden flex-shrink-0">
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        width={64}
                        height={64}
                        sizes="64px"
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-shop-ink truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-shop-muted mt-0.5">
                        Qty {item.quantity} × {formatCurrencyINR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-shop-ink whitespace-nowrap">
                      {formatCurrencyINR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 text-sm border-t border-shop-line pt-4 mb-5">
                <div className="flex justify-between text-shop-muted">
                  <span>Subtotal</span>
                  <span className="text-shop-ink font-medium">
                    {formatCurrencyINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-shop-muted">
                  <span>Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    Free
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline border-t border-dashed border-shop-line pt-4 mb-6">
                <span className="text-base font-bold text-shop-ink">
                  Total payable
                </span>
                <span className="text-2xl font-extrabold text-shop-accent">
                  {formatCurrencyINR(subtotal)}
                </span>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="mb-4 rounded-xl border border-shop-danger/40 bg-shop-danger/10 px-3.5 py-2.5 text-xs font-medium text-shop-danger"
                >
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={!hydrated || submitting}
                className="w-full min-h-[50px] bg-shop-action text-shop-on-action rounded-xl font-bold text-base hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                    Placing order...
                  </>
                ) : (
                  <>
                    Place order · {formatCurrencyINR(subtotal)}
                    <i className="fa-solid fa-arrow-right text-sm" aria-hidden="true" />
                  </>
                )}
              </button>

              <Link
                href="/cart"
                className="mt-3 block text-center text-sm font-medium text-shop-muted hover:text-shop-ink transition"
              >
                ← Back to shopping bag
              </Link>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
