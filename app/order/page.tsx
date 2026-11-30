import type { Metadata } from "next";
import MyOrder from "@/features/order/MyOrder";
export default function OrderPage() { return <MyOrder />; }

export const metadata: Metadata = { title: "Your orders", robots: { index: false, follow: false } };
