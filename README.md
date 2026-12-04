# Khareedo — Next.js frontend migration

This is the existing Khareedo storefront migrated from React/Vite to Next.js App Router. Original source: [modern storefront branch](https://github.com/Rohit30418/ecommerceWeb-/tree/feat/khareedo-modern-storefront).

## Start locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck` and `npm run build` to verify the project before merging.

## Structure

- `app/`: App Router pages, shared layout, providers, loading and error UI
- `components/`: storefront UI, homepage, catalogue, product details, header and footer
- `features/`: cart, login/register, checkout preview and order UI
- `store/`: Redux Toolkit slices, store factory and typed hooks
- `types/`: shared Product and CartItem interfaces
- `services/`: server catalogue requests and reusable React Query hook
- `lib/`: guest cart storage and local notifications
- `common/`, `ui/`, `utils/`: reusable UI and helpers
- `styles/`, `public/`: original storefront CSS and assets

## Frontend phase boundaries

Products still use the original DummyJSON demo catalogue. Guests can browse, add, update and remove cart items locally. Login, register, payment and orders are previews only: no credentials, personal information, real payment or order data is submitted. Firebase is not used by this migration. The original 3D preview is disabled pending React 19 library compatibility and asset migration. The shopping guide uses category matching instead of the optional external AI service. Heading animation uses CSS and the notifications use a small local component rather than adding dependencies. Cache Components are intentionally disabled; this project demonstrates the standard App Router SSR and ISR caching model.

No production authentication or backend exists yet. Do not enter real credentials or payment details. Next.js and dependency versions are unchanged. The original UI is the design reference, but visual parity and runtime/build checks must still be performed locally.

## Learning

See [docs/nextjs-architecture.md](docs/nextjs-architecture.md) for the implemented rendering strategies, interview guide, and local verification checklist. The original [learning plan](docs/learning-plan.md) is also retained.

## Implemented Next.js frontend features

- Server-rendered product detail and search routes; category and homepage ISR (300 seconds).
- Dynamic metadata, route-specific loading, not-found handling, and Suspense for related products.
- Responsive Next Image catalogue imagery, server/client composition, typed Redux wishlist, guest cart, and interactive filters.
- No production backend, payment or authentication. Build and browser verification are still required before merging.

## Premium storefront redesign

See [design review and testing checklist](docs/redesign-review-and-testing.md). The redesign uses ink/ivory/orange tokens, persistent light/dark mode, catalogue-led imagery, responsive shopping screens and trust pages. Production verification and Lighthouse scores are pending. Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS origin for sitemap and indexing; unconfigured previews intentionally block crawling. Checkout and account screens remain non-transactional previews.
