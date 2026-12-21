import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import MyOrder from "@/features/order/MyOrder";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=%2Forder");
  }
  return <MyOrder />;
}

export const metadata: Metadata = {
  title: "Your orders",
  description: "Track, review, and manage your Khareedo orders.",
  robots: { index: false, follow: false },
};
