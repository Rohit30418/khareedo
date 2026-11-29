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
- `services/`: typed React Query catalogue hook
- `lib/`: guest cart storage and local notifications
- `common/`, `ui/`, `utils/`: reusable UI and helpers
- `styles/`, `public/`: original storefront CSS and assets

## Frontend phase boundaries

Products still use the original DummyJSON demo catalogue. Guests can browse, add, update and remove cart items locally. Login, register, payment and orders are previews only: no credentials, personal information, real payment or order data is submitted. Firebase is not used by this migration. The original 3D preview is disabled pending React 19 library compatibility and asset migration. The shopping guide uses category matching instead of the optional external AI service. Heading animation uses CSS and the notifications use a small local component rather than adding dependencies. Cache Components are disabled until the rendering/caching lesson.

No production authentication or backend exists yet. Do not enter real credentials or payment details. Next.js and dependency versions are unchanged. The original UI is the design reference, but visual parity and runtime/build checks must still be performed locally.

## Learning

See [docs/learning-plan.md](docs/learning-plan.md). Work one concept at a time, not one type annotation at a time.
