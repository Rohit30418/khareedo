"use client";
import React from "react";
import { useAppSelector } from "@/store/hooks";
import type { CartItem } from "@/types/cart";
import Link from "next/link";
import InnerBanner from "../../common/InnerBanner";
import { displayPrice } from "../../utils/catalog";

const formatDate = (date: string) => {
  try {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? "Date unavailable" : parsed.toLocaleDateString("en-IN", {day:"2-digit",month:"short",year:"numeric"});
  } catch {
    return "Date unavailable";
  }
};

const OrderSkeleton = () => (
  <div className="kh-order-grid" aria-label="Loading your orders">
    {[1,2,3].map(i => <div className="kh-order-card kh-order-skeleton" key={i}>
      <span className="kh-order-skeleton-img"/>
      <span className="kh-order-skeleton-lines"><i/><i/><i/></span>
    </div>)}
  </div>
);

const MyOrder = () => {
  const {myOrder:rawOrders = [], ordersLoading, ordersError} = useAppSelector(state => state.user);

  const orders = rawOrders as (CartItem & { paymentStatus?: string; paymentMethod?: string; orderDate?: string })[];
  return (
    <div className="kh-orders kh-page kh-order-experience">

      <InnerBanner title="Your orders" />
      <div className="container mx-auto px-5 kh-order-page">
        <div className="kh-order-page-head">
          <div>
            <span className="kh-kicker">ACCOUNT / ORDER HISTORY</span>
            <h1>Every choice, <em>in one place.</em></h1>
            <p>Review the purchases recorded while exploring the Khareedo demo.</p>
          </div>
          <Link href="/productCategory/mobile-accessories" className="kh-pill kh-pill-outline">Keep exploring <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"/></Link>
        </div>

        <div className="kh-order-demo-note" role="note">
          <i className="fa-solid fa-circle-info" aria-hidden="true"/>
          <span>These are demonstration orders. Real card charges, shipping and delivery tracking are not provided.</span>
        </div>

        {ordersLoading ? <OrderSkeleton/> : ordersError ? (
          <div className="kh-order-empty" role="alert">
            <span className="kh-order-empty-symbol"><i className="fa-solid fa-triangle-exclamation" aria-hidden="true"/></span>
            <h2>Couldn't load your order history</h2>
            <p>{ordersError}</p>
            <button className="kh-pill kh-pill-primary" type="button" onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : !orders.length ? (
          <div className="kh-order-empty">
            <span className="kh-order-empty-symbol"><i className="fa-solid fa-bag-shopping" aria-hidden="true"/></span>
            <span className="kh-order-empty-kicker">YOUR FIRST FIND IS WAITING</span>
            <h2>No demo orders yet.</h2>
            <p>Order history will be connected when the backend is ready. No orders are submitted in this frontend preview.</p>
            <Link href="/productCategory/mobile-accessories" className="kh-pill kh-pill-primary">Explore the catalogue <i className="fa-solid fa-arrow-right" aria-hidden="true"/></Link>
          </div>
        ) : (
          <>
            <p className="kh-order-count">{orders.length} recorded {orders.length === 1 ? "item" : "items"}</p>
            <div className="kh-order-grid">
              {orders.map((item, index) => (
                <article className="kh-order-card" key={item.id || index}>
                  <div className="kh-order-card-image">
                    {item.thumbnail ? <img loading="lazy" src={item.thumbnail} alt={item.title || "Ordered product"} /> : <i className="fa-solid fa-box" aria-hidden="true"/>}
                  </div>
                  <div className="kh-order-card-body">
                    <div className="kh-order-card-top"><span>DEMO ORDER / {String(index + 1).padStart(2,"0")}</span><span className="kh-order-status">{item.paymentStatus || "Recorded"}</span></div>
                    <h2>{item.title || "Product"}</h2>
                    <p className="kh-order-date"><i className="fa-regular fa-calendar" aria-hidden="true"/> {formatDate(item.orderDate || item.date)}</p>
                    <div className="kh-order-tags">
                      <span><i className="fa-solid fa-box" aria-hidden="true"/> Qty {Number(item.quantity || 1)}</span>
                      {item.paymentMethod && <span><i className="fa-regular fa-credit-card" aria-hidden="true"/> {item.paymentMethod}</span>}
                    </div>
                    <div className="kh-order-card-bottom">
                      <span>Recorded item total</span>
                      <strong>₹{(displayPrice(item) * Number(item.quantity || 1)).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default MyOrder;
