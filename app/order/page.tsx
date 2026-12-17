import type { Metadata } from "next";
import MyOrder from "@/features/order/MyOrder";
export default function OrderPage() { return <MyOrder />; }

export const metadata: Metadata = { title: "Your orders", description: "Preview the order history interface without placing orders.", robots: { index: false, follow: false } };
