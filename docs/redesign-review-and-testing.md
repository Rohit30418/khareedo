# Khareedo — redesign review and launch checklist

## Design and source review

- Replaced the decorative gradient/ring hero and disabled 3D control with real catalogue product imagery, a carousel and a clear collection link.
- Removed generic claims and fake contact details. Replaced the old “Everyday finds. Extraordinary little details” headline with “Your everyday tech, sorted.” and “Find something worth keeping” with category-specific copy.
- Replaced generic three-feature marketing cards with actual collection links and products. The demo disclosure is visible in the header, home and checkout.
- Use Manrope headings, Inter body, ivory/ink surfaces and orange accents. Dark mode follows the system initially and stores an explicit preference locally.
- Retained the existing App Router SSR product and search pages, ISR home/category routes, dynamic metadata, Suspense, Redux and local guest cart. The wishlist resets on a full reload by design.
- Replaced payment-detail fields with a non-transactional payment-choice preview. Registration and login are local previews only; no credentials are transmitted by the implemented forms. Contact delivery and spam protection are deliberately deferred.
- Accessibility changes include labelled quantity controls, pressed states, skip link, visible focus, mobile drawer focus management, reduced motion and semantic forms. Actual keyboard/screen reader checks are required.
- Performance changes include Next Image, two optimized fonts instead of duplicate remote fonts, on-demand guide loading, and fewer initial decorative effects. The old CSS layout layers are retained; a later measured CSS/bundle audit may remove additional unused styles.
- Added About, Contact, Privacy and Terms, metadata routes, favicon and a social preview. No fabricated business address or contact. Replace marked email placeholders before a real launch.

This is a source review, not a browser or accessibility certification. No Lighthouse scores or Core Web Vitals have been measured yet.

## Local checks

Run these on the redesign branch:
```sh
npm ci
npm run typecheck
npm run build
npm run start
```
Build requires network access to the catalogue and Google font assets. Set NEXT_PUBLIC_SITE_URL to the actual public HTTPS origin before building for deployment (or use Vercel production URL). Without a public origin, robots.txt disallows indexing and sitemap.xml is intentionally empty. Keep preview deployments non-indexed.

- [ ] Home: collection links, carousel controls, actual product imagery and main shopping CTA.
- [ ] Categories: sorting, price/rating filters, pagination, reset and mobile drawer.
- [ ] Product: valid and invalid IDs, thumbnails, tabs, quantity, bag and wishlist, related products, demo review disclosure.
- [ ] Search: empty query, valid query, no results and upstream error.
- [ ] Shopping bag: add, remove, quantity boundaries, totals, refresh, empty/loading states.
- [ ] Wishlist: toggle from card/details, navigation, empty state, expected reset on refresh.
- [ ] Sign-in/registration: invalid email, password confirmation, sample-only local confirmation.
- [ ] Checkout: empty bag, each payment choice, no payment/order submission and confirmation preview.
- [ ] Trust pages, footer links, missing route/404, errors and retry.
- [ ] Theme: initial system setting, toggle and persist, no visible theme flash.
- [ ] 320px, 375px, 768px, 1024px, 1440px viewport; no horizontal overflow or obscured controls.
- [ ] Chrome, Firefox, Safari/Edge; slow 4G simulation and offline/error recovery.

## Technical checks

- [ ] Run Lighthouse against a production build in a clean browser profile on mobile and desktop. Test home, category and product, three runs each; record median. Target 90+ Performance, Accessibility, Best Practices and SEO on indexable catalogue pages. Non-indexed preview/account pages intentionally differ.
- [ ] Record LCP (target <=2.5s), CLS (<=0.1), and use field data for INP (<=200ms target) when available. Lighthouse lab data is not field INP.
- [ ] Verify one descriptive H1, labels, focus order, focus trap/return, reduced motion, screen-reader names and contrast in both themes; automated checks do not replace manual review.
- [ ] Inspect network and bundle output; confirm catalogue requests run on server where expected, hero image is prioritized and below-fold images lazy load. Inspect unused CSS and Font Awesome cost if targets are missed.
- [ ] Verify /robots.txt, /sitemap.xml, favicon and Open Graph image. Test WhatsApp/social preview on the actual deployed URL.
- [ ] Review npm audit, HTTPS, environment configuration, no exposed credentials and dependency updates.

## Small user test

Recruit 3–5 people who regularly shop on mobile. Do not tell them how to complete tasks.
1. Find a smartphone within a chosen budget.
2. Compare specifications and images for a product.
3. Save a product and find it again in the wishlist.
4. Add two units to the bag, change quantity and remove an item.
5. Complete checkout preview and explain whether any real purchase occurred.

Observe time, wrong taps, hesitation, ability to recover, visibility of the demo disclosure and where they abandon. Afterwards ask: What did you expect? What was confusing? Did you trust the product information? What was hardest on your phone? What would you change? Record observations, not invented ratings.

## Pre-launch

- [ ] Verify build and functional tests; merge only after review.
- [ ] Connect a real public HTTPS domain and set canonical origin.
- [ ] Confirm catalogue imagery usage rights and replace any marked contact details with consented, public details.
- [ ] Review privacy/terms for the actual deployment; no analytics or form delivery is currently configured.
- [ ] Confirm public portfolio description, backups via Git, deployment rollback and environment configuration.
- [ ] If moving to real commerce, add verified authentication, backend authorization, order storage, compliant payment service, server validation, spam protection, real contact delivery and legal review before accepting any personal data or payments.

## After launch

If privacy-appropriate analytics are enabled and disclosed, review weekly: visits by device, product discovery and search usage, empty searches, wishlist and bag interactions, errors, Web Vitals and where users abandon the demo flow. Use voluntary feedback from testers or repository issues if enabled; avoid collecting credentials, payment details or unnecessary personal data. Prioritize one observed usability issue per iteration and rerun the relevant tests.

## Dark-mode regression audit

The wishlist and theme switch use SVG icons. Product details, cart, related pagination, notifications, search and form states use paired semantic color tokens. Source-level WCAG contrast calculations passed for 10 text/background pairs (4.5:1 minimum) and one control-border pair (3:1 minimum) in each theme. This is not an automated rendered-page accessibility audit.

Verify both themes at desktop and mobile sizes: toggle and reload; switch routes and open drawers; test wishlist empty/filled, quantity controls, selected filters, active pagination, search, errors, loading, toast messages, checkout and the shopping guide. Check keyboard focus and disabled states. Run Lighthouse/axe on rendered pages in each theme. Do not claim full accessibility or browser verification until these checks pass.
