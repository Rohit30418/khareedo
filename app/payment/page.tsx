import type { Metadata } from "next";
import Payment from "@/features/checkout/Payment";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
export default function PaymentPage() {
const user=getCurrentUser();
if (!user) {
    redirect("/login?callbackUrl=%2Payment");
}    
return <Payment />; }

export const metadata: Metadata = { title: "Checkout preview", description: "Preview checkout payment choices without submitting payment data.", robots: { index: false, follow: false } };
