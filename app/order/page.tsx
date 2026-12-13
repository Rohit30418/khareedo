import type { Metadata } from "next";
import MyOrder from "@/features/order/MyOrder";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
export default function OrderPage() {

const user=getCurrentUser()
if (!user) {
    redirect("/login?callbackUrl=%2Order")
}   
    return <MyOrder />; }

export const metadata: Metadata = { title: "Your orders", description: "Preview the order history interface without placing orders.", robots: { index: false, follow: false } };
