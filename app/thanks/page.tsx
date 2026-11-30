import type { Metadata } from "next";
import React from "react";
import Link from "next/link";

const Thanks = () => (
  <div className="kh-confirmation">
    <section className="kh-confirmation-card" aria-labelledby="kh-thanks-title">
      <div className="kh-confirmation-icon" aria-hidden="true"><i className="fa-solid fa-check" /></div>
      <p className="kh-kicker">CHECKOUT DEMONSTRATION</p>
      <h1 id="kh-thanks-title">Order confirmation preview.</h1>
      <p>
        Thank you for trying Khareedo. This is a portfolio e-commerce demonstration;
        no real card payment, delivery, or confirmation email is guaranteed.
        No order has been recorded in this frontend preview.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link className="kh-pill kh-pill-primary" href="/order">View orders ↗</Link>
        <Link className="kh-pill kh-pill-outline" href="/">Continue browsing</Link>
      </div>
    </section>
  </div>
);
export default Thanks;
export const metadata: Metadata = { title: "Confirmation preview", description: "View the demonstration checkout confirmation.", robots: { index: false, follow: false } };
