import type { Metadata } from "next";
import Cart from "@/features/cart/Cart";
export default function CartPage() { return <Cart />; }

export const metadata: Metadata = { title: "Shopping bag", description: "Review products and quantities in your demo shopping bag.", robots: { index: false, follow: false } };
