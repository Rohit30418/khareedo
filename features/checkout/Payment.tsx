"use client";
import { useEffect, useState } from "react";
import Link from "@/components/ui/StoreLink";
import { readGuestCart } from "@/lib/guest-cart";
import { displayPrice } from "@/utils/catalog";
import { CheckoutSkeleton } from "@/components/ui/StorefrontSkeleton";

const methods = ["Cash on delivery", "Card", "UPI"];
export default function Payment() {
  const [total, setTotal] = useState<number | null>(null);
  const [method, setMethod] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => { setTotal(readGuestCart().reduce((sum, item) => sum + displayPrice(item) * item.quantity, 0)); }, []);
  return <div className="kh-page">
    <section className="kh-info">
      <Link href="/cart">← Back to shopping bag</Link>
      <h1>Checkout preview</h1>
      <p>This is a demonstration. No payment, delivery or order is processed. No card, UPI or personal details are required.</p>
      {total === null ? <CheckoutSkeleton/> : total === 0 ? <p>Your bag is empty. <Link href="/products">Browse products</Link>.</p> :
      <form onSubmit={e => {e.preventDefault(); if (!method) {setError("Select a payment method to continue."); return;} setError(""); setConfirmed(true);}}>
        <div className="kh-checkout-panel kh-preview-total"><span>Demo total (excludes delivery)</span><strong>₹{total.toLocaleString("en-IN")}</strong></div>
        <fieldset className="kh-preview-methods"><legend>Choose a demonstration payment method</legend>
          {methods.map(item => <label key={item}><input type="radio" name="method" value={item} checked={method === item} onChange={() => {setMethod(item);setError("");setConfirmed(false);}} />{item}</label>)}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <button className="kh-pill kh-pill-primary" type="submit">Preview checkout</button>
        {confirmed && <div role="status"><p>Preview complete. No payment was made and no order was placed.</p><Link href="/thanks">View confirmation preview</Link></div>}
      </form>}
    </section>
  </div>;
}
