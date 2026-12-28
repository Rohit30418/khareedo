# Khareedo — Full-Stack Next.js E-Commerce Storefront

Khareedo is a full-stack e-commerce portfolio application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **React Context**, **Zod**, and **Prisma**. It combines a fast, SEO-friendly storefront backed by the DummyJSON product catalogue with complete authentication, wishlist, shopping bag, checkout, and order management workflows.

## Key Features

- **Storefront & Discovery:** Server-rendered product detail and search pages, category filtering and sorting, responsive `next/image` galleries, route-level loading skeletons, and persistent light/dark themes.
- **Product Detail Quantity Sync:** Increment or decrement product quantity and add/update the exact selected quantity in the shopping bag (persisted for both guests and signed-in users).
- **Authentication & Profile:** Registration and sign-in with bcrypt password hashing, HttpOnly session cookies, safe `callbackUrl` redirects, and a styled account profile page showing saved addresses and quick links.
- **Wishlist (Guest + Account Sync):** Save/remove products with instant feedback; guests manage their wishlist in `localStorage`, and items automatically sync to their account upon signing in.
- **Shopping Bag (Guest + Server):** Guest shoppers can view, adjust quantities, and remove items locally before signing in; signed-in bags are paginated and priced authoritatively on the server.
- **End-to-End Order Process:** Validated checkout form with saved address picker, demo payment method selection (`COD`, `UPI`, `Card`), transactional order creation that clears the cart, real order confirmation (`/thanks?orderId=...`), filterable/paginated order history (`/order`), order progress timeline (`/order/[id]`), and inline cancellation (`PAID` → `REFUNDED`).
- **Security & Validation:** Zod validation across forms and APIs, strict session & ownership checks on protected routes, server-side pricing/total computation, and same-origin request checks on mutations.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, custom design tokens (light & dark mode)
- **State & Forms:** React Context, Zod
- **Database Layer:** Prisma schema & PostgreSQL migrations (non-persistent no-op stub in local development when `DATABASE_URL` is unset; production requires `DATABASE_URL`)
- **Testing:** Node built-in test runner (`node:test`) via `tsx`

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start the development server
- `npm run build` — Build for production
- `npm run lint` — Run ESLint
- `npx --yes tsx --test lib/order-utils.test.ts lib/cart-count.test.ts lib/wishlist-utils.test.ts` — Run unit tests

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Editorial storefront homepage with featured collections |
| `/products`, `/productCategory/[Category]` | Filterable & sortable product catalogue |
| `/search?q=...` | Full-text catalogue search |
| `/[category]/[slug]/[encId]` | Product detail page with exact quantity cart updates |
| `/wishlist` | Saved products (guest local view & account sync) |
| `/cart` | Shopping bag (guest local view & authenticated server bag) |
| `/payment` | Authenticated checkout with shipping form & payment method |
| `/thanks?orderId=...` | Real order confirmation summary |
| `/order`, `/order/[id]` | Filterable order history, progress timeline & cancellation |
| `/profile` | Account profile, saved addresses & quick links |

## Production Note

Products, pricing, and checkout are for demonstration—no real payments or shipments are processed. Configure PostgreSQL (`DATABASE_URL`) and `NEXT_PUBLIC_SITE_URL` before deploying publicly for persistent storage and SEO indexing.
