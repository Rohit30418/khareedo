# Khareedo — Next.js architecture and interview guide

## Rendering decisions

| Route | Rendering approach | Why |
| --- | --- | --- |
| / | Static generation with 300-second ISR | Public featured catalogue can be reused |
| /productCategory/[Category] | Popular categories prerendered using generateStaticParams; 300-second ISR | Faster collection pages; other valid categories can be generated on demand |
| /[category]/[slug]/[encId] | Request-time SSR with no-store | Product detail price and stock data should be fresh when the server renders |
| /search?q=... | Request-time SSR using searchParams | Results depend on the visitor's search |
| /cart and /wishlist | Client state within App Router pages | Browser cart and interactive Redux wishlist |
| /login, /register, /payment, /order | Frontend previews | No real authentication, order recording or payment processing |

Cache Components remain disabled. React cache in services/catalog.server.ts deduplicates calls during a server render, while Next fetch revalidate controls persistent data caching. These are separate mechanisms. Client navigation and prefetching can affect when a fresh server request occurs.

## Important files to study

1. app/[category]/[slug]/[encId]/page.tsx: async params, metadata, notFound, SSR, Suspense.
2. services/catalog.server.ts: data access, validation of route inputs, cache policies, upstream status handling.
3. app/productCategory/[Category]/page.tsx: generateStaticParams, revalidation and category metadata.
4. components/Product/ProductCategory.tsx: filtering, sorting, pagination and responsive filters.
5. app/page.tsx and components/home/Landingmain.tsx: server data passed to interactive carousel; MainBody composed as server children.
6. app/search/page.tsx: searchParams and server-rendered search results.
7. app/providers.tsx, store/store.ts, store/wishlist-slice.ts: client provider and typed Redux state.
8. common/LazyImg.tsx and next.config.ts: Next Image with allowed remote CDN and responsive image sizes.
9. app/loading.tsx, app/error.tsx, app/not-found.tsx and product loading.tsx: loading, retry and invalid links.

## Interview questions

- Why is a Server Component different from SSR? A Server Component can be rendered at build time or request time; SSR describes when the HTML is generated.
- Why is the gallery still a Client Component? It needs state, event handlers and browser cart APIs.
- Why not use React Query for initial data? Public data is already available on the server; adding another initial client fetch creates an unnecessary request. React Query remains available for future interactive client queries.
- Why use React cache for getProduct? The page and generateMetadata can share the same result during rendering, without introducing persistent caching of fresh product prices.
- What is ISR? A statically rendered page can be regenerated after the revalidation interval; stale content may be served while regeneration happens.
- How does Suspense help? Related products can load separately instead of blocking the main detail content.
- How are images optimized? next/image serves appropriately sized images through the configured optimization pipeline.
- How is state handled? Redux for wishlist during the browsing session; browser storage for the guest cart; no global mutable server store.
- How is authentication handled? It is not implemented yet. Real protected routes require verified sessions and server-side authorization. Redux flags do not provide security.
- Why no Server Actions or Route Handlers? The public read-only catalogue can be fetched directly in Server Components, and cart/wishlist are browser-local. Add server mutations and authenticated APIs when a real backend is introduced.

## Verify before merging or claiming runtime results

Run npm ci, npm run typecheck, npm run build, npm run start. Build requires upstream DummyJSON and font access. Check the production build's route output for static, ISR and dynamic routes. Visit home, each popular category, another category, search, a valid product and invalid product ID, cart, wishlist, login/register and demo checkout. Test narrow mobile and desktop widths, image requests, metadata, related-product streaming and upstream failure behavior. Wishlist intentionally resets on full reload. Verify no direct initial product fetch in browser DevTools. Measure Lighthouse before and after if reporting performance gains. No build or runtime verification has been recorded for this branch yet.

## Resume description (after local verification)

Khareedo — Next.js e-commerce storefront (portfolio project). Next.js App Router, React, TypeScript, Redux Toolkit and Tailwind CSS. Migrated a React storefront to a hybrid server/client architecture using SSR for product details and search, ISR for catalogue pages, dynamic metadata, optimized images, Suspense and typed interactive state. Integrated public DummyJSON catalogue and browser-local shopping cart; checkout is a demonstration, not real commerce.
