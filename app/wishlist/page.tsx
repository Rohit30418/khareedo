import type { Metadata } from "next";
import Wishlist from "@/components/Product/Wishlist";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Wishlist", description: "Review products saved during this browsing session.", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function WishlistPage()
 {
const user= await getCurrentUser();
if (!user) {
    redirect("/login?callbackUrl=%2Fwishlist");
}    
    return <Wishlist />; }
