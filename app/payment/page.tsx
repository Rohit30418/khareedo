import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Payment from "@/features/checkout/Payment";

export const dynamic = "force-dynamic";

export default async function PaymentPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    redirect("/login?callbackUrl=%2Fpayment");
  }

  const profile = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      name: true,
      email: true,
      phone: true,
      addresses: true,
    },
  });

  if (!profile) {
    redirect("/login?callbackUrl=%2Fpayment");
  }

  return (
    <Payment
      initialProfile={{
        name: profile.name,
        email: profile.email,
        phone: profile.phone ?? "",
        addresses: profile.addresses.map((addr) => ({
          id: addr.id,
          address: addr.address,
          city: addr.city,
          state: addr.state ?? "",
          country: addr.country,
          postalCode: addr.postalCode ?? "",
          isDefault: addr.isDefault,
        })),
      }}
    />
  );
}

export const metadata: Metadata = {
  title: "Checkout",
  description: "Confirm your shipping details and place your order on Khareedo.",
  robots: { index: false, follow: false },
};
