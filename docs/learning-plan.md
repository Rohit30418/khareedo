# Interview-focused learning plan

You already know React. Use this migrated project to learn the additional concepts employers expect.

## Lesson 1 — TypeScript
Read `types/product.ts`, `types/cart.ts`, `components/Product/ProductCard.tsx`, and `lib/guest-cart.ts`.
Explain interface vs type, optional properties, unions, unknown vs any, generics, Pick, ReturnType, type guards and React event typing. Exercise: write a type guard for a Product response and explain why a type assertion alone does not validate JSON.

## Lesson 2 — Next.js App Router
Read `app/layout.tsx`, `app/page.tsx`, `app/productCategory/[Category]/page.tsx` and `app/[category]/[slug]/[encId]/page.tsx`.
Explain server/client boundaries, Link vs useRouter, async params, nested layouts, hydration, loading and error boundaries.
Exercise: add category metadata and convert one catalogue fetch to a Server Component; keep interactive filters in a Client Component.

## Lesson 3 — Redux Toolkit
Read `store/store.ts`, `store/hooks.ts`, `store/user-slice.ts` and `app/providers.tsx`.
Explain PayloadAction, RootState, AppDispatch, typed hooks, per-request store creation and why Provider is a Client Component.
Exercise: implement a typed wishlist slice, add its reducer to the store, and wire one existing product card button. Do not persist any account data until the backend is ready.

## Lesson 4 — Rendering and data
Explain CSR, SSR, SSG, ISR, caching, React Query caching, Suspense, and how those concepts differ. Implement one real server-side catalogue route. Cache Components are intentionally off for the first migration; use the installed Next.js docs before enabling.

## Backend later
MongoDB, validated Route Handlers, secure authentication and sessions, server-side authorization, orders and checkout. Keep the frontend preview independent until these are implemented.

## Local review
Run npm ci, npm run typecheck, npm run build. Check home, category filters and pagination, product detail, guest cart add/update/delete, mobile header/search, account forms, checkout preview, order and 404 screens. Never enter real credentials/payment data. Compare against the original React app. Treat the migration branch as work in progress until these checks pass.
