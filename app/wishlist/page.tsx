import type { Metadata } from "next";
import Wishlist from "@/components/Product/Wishlist";
export const metadata: Metadata = { title: "Wishlist", description: "Review products saved during this browsing session.", robots: { index: false, follow: false } };
export default function WishlistPage() { return <Wishlist />; }
