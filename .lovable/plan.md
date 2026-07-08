# Checkout Hardening, Catalog Expansion & Build Quality

Mapping your intent onto this project's real stack: cart state is **Zustand** (not Redux), server logic is **TanStack `createServerFn`** (not Vercel/Express), env is **Vite + Lovable Cloud** (not `NEXT_PUBLIC`), and hosting is Lovable's Cloudflare Workers (the "zero-cost deploy" is already the platform). I'll implement the substance of each item; a couple of literal sub-items (Vercel config, Redux) are N/A and folded into equivalents.

## 1. Pre-Checkout Inventory Validation & Reconciliation

Add a `validateCart` server function in `checkout.functions.ts` (before the existing `createCheckoutSession`):

- Accepts the cart line items (`variantId`, `quantity`).
- Queries live `product_variants.stock` for all variant IDs in one round-trip.
- Reconciles each line to `min(requested, stock)`; drops lines whose stock is 0; returns a structured result:
  ```text
  { ok: boolean, lines: [{variantId, requested, available, adjusted}], removed: [...] }
  ```
- This reuses the same clamp logic already in the cart store/merge algorithm.

In `checkout.tsx` `handlePay()`:
- Call `validateCart` first. If any line was adjusted or removed, apply the corrections to the Zustand store (`setQuantity`/`removeLine`), fire a `toast` explaining exactly what changed, and **abort** the redirect so the user can review.
- Only when `ok` is true proceed to `createCheckoutSession`.

`createCheckoutSession` already recomputes prices/stock server-side and will keep its throw-based guard as the last line of defense (so it stays safe even if the client skips validation).

## 2. Catalog Expansion

Expand seed data via a **migration** (idempotent upserts keyed on slug/SKU) — data seeding belongs in a migration per platform rules:

- Grow to ~30 products spread evenly across the existing categories (Running, Basketball, Training, Lifestyle) plus add a couple of new logical categories (e.g. Skateboarding, Kids).
- Each product: structured name, rich description, brand, gender, `base_price`, `featured` flag, 1–2 image URLs, and multiple variants each with a unique SKU, size, color, and varied stock counts (including a few low/zero-stock variants so the validation in item 1 is demonstrable).
- Images use stable external URLs (Unsplash) so no asset pipeline is needed.
- Frontend grid, filter sidebar, and category nav already render dynamically from `listProducts`/`getProductFacets`/`listCategories`, so no layout changes are needed — I'll verify facets (sizes/colors/price range) still render cleanly with the larger dataset.

## 3. Error Resolution & Code Quality

- Add a reusable `ErrorBoundary` component and wrap the cart drawer and checkout/success routes so a render error shows a graceful fallback instead of a white screen.
- Silence the benign auth noise: the "Invalid Refresh Token" / "Failed to fetch" logs come from a stale guest session; handle the refresh error in the auth listener so it clears the session quietly instead of throwing to console.
- Run `tsgo --noEmit` and ESLint; fix any `any`/warnings surfaced (build currently already typechecks clean).

## 4. Build & Env Hygiene

- Confirm secret/public env separation is already correct (`VITE_*` public, `process.env.*` server-only secrets like `STRIPE_SECRET_KEY`) — audit and document, no key moves.
- Lazy-load heavy non-critical route chunks where it helps (checkout/success) via route-level code splitting.
- Verify the production build completes clean (the platform build runs automatically).

## Technical notes
- New server fn lives in the existing `src/features/checkout/api/checkout.functions.ts` (keeps helpers inside handlers to satisfy the serverFn split transform).
- Reconciliation reuses `useCartStore` actions already present (`setQuantity`, `removeLine`, `replaceLines`).
- Catalog changes are a single additive migration; no schema changes to existing tables beyond possibly adding categories rows.

Confirm and I'll implement, starting with items 1 and 2.