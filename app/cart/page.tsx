import type { Metadata } from "next";
import Cart from "@/features/cart/Cart";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const user = await getCurrentUser();
  return <Cart isLoggedIn={Boolean(user)} />;
}

export const metadata: Metadata = {
  title: "Shopping bag",
  description: "Review products and quantities in your Khareedo shopping bag.",
  robots: { index: false, follow: false },
};
