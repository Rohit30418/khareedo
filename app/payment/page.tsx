import type { Metadata } from "next";
import Payment from "@/features/checkout/Payment";
export default function PaymentPage() { return <Payment />; }

export const metadata: Metadata = { title: "Checkout preview", description: "Preview checkout payment choices without submitting payment data.", robots: { index: false, follow: false } };
