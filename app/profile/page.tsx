import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/ui/StoreLink";
import InnerBanner from "@/common/InnerBanner";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizeOrderDate } from "@/lib/order-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My profile",
  description: "Manage your Khareedo account details and saved addresses.",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const currUser = await getCurrentUser();
  if (!currUser) {
    redirect("/login?callbackUrl=%2Fprofile");
  }

  const [user, orderCount, wishlistCount, cartItems] = await Promise.all([
    prisma.user.findUnique({
      where: { id: currUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gender: true,
        createdAt: true,
        addresses: true,
      },
    }),
    prisma.order.count({ where: { userId: currUser.id } }),
    prisma.wishlistItem.count({ where: { userId: currUser.id } }),
    prisma.cartItem.findMany({
      where: { userId: currUser.id },
      select: { quantity: true },
    }),
  ]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!user) {
    redirect("/login?callbackUrl=%2Fprofile");
  }

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "U";

  return (
    <div className="kh-page bg-shop-bg min-h-screen pb-24 text-shop-ink">
      <InnerBanner title="Your profile" />

      <div className="container mx-auto max-w-5xl px-5 pt-10 space-y-8">
        {/* Account Overview Card */}
        <section className="bg-shop-paper border border-shop-line rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="w-16 h-16 rounded-2xl bg-shop-action text-shop-on-action flex items-center justify-center text-xl font-bold flex-shrink-0"
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-shop-ink truncate">
                {user.name}
              </h2>
              <p className="text-sm text-shop-muted truncate">{user.email}</p>
              <p className="text-xs text-shop-muted mt-1">
                Member since {sanitizeOrderDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/order" className="kh-pill kh-pill-primary whitespace-nowrap">
              View orders
            </Link>
            <Link href="/products" className="kh-pill kh-pill-outline whitespace-nowrap">
              Keep shopping
            </Link>
          </div>
        </section>

        {/* Quick Stats */}
        <section
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          aria-label="Account summary"
        >
          <Link
            href="/order"
            className="bg-shop-paper border border-shop-line rounded-2xl p-5 hover:border-shop-accent/50 transition"
          >
            <span className="block text-xs font-semibold uppercase tracking-wider text-shop-muted">
              Orders
            </span>
            <strong className="mt-1.5 block text-3xl font-extrabold text-shop-ink">
              {orderCount}
            </strong>
            <span className="mt-1 inline-block text-xs font-medium text-shop-accent">
              Manage orders →
            </span>
          </Link>

          <Link
            href="/wishlist"
            className="bg-shop-paper border border-shop-line rounded-2xl p-5 hover:border-shop-accent/50 transition"
          >
            <span className="block text-xs font-semibold uppercase tracking-wider text-shop-muted">
              Wishlist
            </span>
            <strong className="mt-1.5 block text-3xl font-extrabold text-shop-ink">
              {wishlistCount}
            </strong>
            <span className="mt-1 inline-block text-xs font-medium text-shop-accent">
              View saved items →
            </span>
          </Link>

          <Link
            href="/cart"
            className="bg-shop-paper border border-shop-line rounded-2xl p-5 hover:border-shop-accent/50 transition"
          >
            <span className="block text-xs font-semibold uppercase tracking-wider text-shop-muted">
              Shopping bag
            </span>
            <strong className="mt-1.5 block text-3xl font-extrabold text-shop-ink">
              {cartCount}
            </strong>
            <span className="mt-1 inline-block text-xs font-medium text-shop-accent">
              Go to bag →
            </span>
          </Link>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Personal Details */}
          <section
            className="lg:col-span-5 bg-shop-paper border border-shop-line rounded-2xl p-6"
            aria-labelledby="profile-details-heading"
          >
            <h2
              id="profile-details-heading"
              className="text-lg font-bold text-shop-ink mb-4 border-b border-shop-line pb-3"
            >
              Account details
            </h2>
            <dl className="space-y-3.5 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-shop-muted">
                  Full name
                </dt>
                <dd className="text-shop-ink font-medium mt-0.5">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-shop-muted">
                  Email address
                </dt>
                <dd className="text-shop-ink font-medium mt-0.5 break-all">
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-shop-muted">
                  Phone number
                </dt>
                <dd className="text-shop-ink font-medium mt-0.5">
                  {user.phone || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-shop-muted">
                  Gender
                </dt>
                <dd className="text-shop-ink font-medium mt-0.5 capitalize">
                  {user.gender ? user.gender.replace(/-/g, " ") : "Not specified"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Saved Addresses */}
          <section
            className="lg:col-span-7 bg-shop-paper border border-shop-line rounded-2xl p-6"
            aria-labelledby="profile-addresses-heading"
          >
            <div className="flex items-center justify-between gap-3 mb-4 border-b border-shop-line pb-3">
              <h2
                id="profile-addresses-heading"
                className="text-lg font-bold text-shop-ink"
              >
                Saved addresses ({user.addresses.length})
              </h2>
              <Link
                href="/payment"
                className="text-xs font-semibold text-shop-accent hover:underline"
              >
                Manage at checkout →
              </Link>
            </div>

            {user.addresses.length === 0 ? (
              <div className="rounded-xl bg-shop-soft border border-dashed border-shop-line p-6 text-center">
                <p className="text-sm font-medium text-shop-ink">
                  No saved addresses yet
                </p>
                <p className="text-xs text-shop-muted mt-1">
                  Add and save a shipping address during checkout for faster orders.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.addresses.map((address) => (
                  <article
                    key={address.id}
                    className="rounded-xl bg-shop-soft border border-shop-line p-4 text-sm"
                  >
                    {address.isDefault && (
                      <span className="inline-block mb-2 px-2 py-0.5 rounded text-[11px] font-bold bg-shop-action text-shop-on-action">
                        Default
                      </span>
                    )}
                    <p className="font-semibold text-shop-ink">
                      {address.address}
                    </p>
                    <p className="text-shop-muted mt-1">
                      {address.city}
                      {address.state ? `, ${address.state}` : ""}
                      {address.postalCode ? ` ${address.postalCode}` : ""}
                    </p>
                    <p className="text-shop-muted">{address.country}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}