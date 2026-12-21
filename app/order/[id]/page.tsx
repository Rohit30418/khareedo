import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeOrderRecord } from "@/lib/order-utils";
import OrderDetail from "@/features/order/OrderDetail";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/order/${id}`)}`);
  }

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return <OrderDetail initialOrder={serializeOrderRecord(order)} />;
}

export const metadata: Metadata = {
  title: "Order details",
  description: "View your Khareedo order status, shipping snapshot, and items.",
  robots: { index: false, follow: false },
};
