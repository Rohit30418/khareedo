import type { Metadata } from "next";
import Wishlist from "@/components/Product/Wishlist";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Review and manage your saved Khareedo products.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await getCurrentUser();
  return <Wishlist isLoggedIn={Boolean(user)} />;
}
