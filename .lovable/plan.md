# Nike-Inspired Ecommerce — Foundation Phase

A note on stack: this project runs on **TanStack Start (React 19 + Vite + TypeScript)** with **Lovable Cloud (Supabase)**. Per your answers, we use **Supabase Auth** (not Clerk), **built-in Stripe**, and **built-in email**. Server logic uses **TanStack server functions / server routes** (not Edge Functions). Hosting is Lovable (not Vercel). Everything else from your spec maps cleanly.

This first build delivers a production-grade foundation. Cart, checkout, admin, and emails follow in sequenced follow-ups.

## What this phase delivers

1. Lovable Cloud enabled (Postgres + Storage + Auth + RLS).
2. Full normalized database schema with indexes, constraints, and RLS.
3. Supabase Auth (email/password + Google) with a roles table for admin.
4. Nike-inspired design system (bold black/white, strong type, Framer Motion).
5. Storefront core: cinematic **Home**, **Product listing** (filters/sort/pagination), **Product detail** (gallery, variants, size selection).
6. Data layer with TanStack Query + server functions; Zustand wired for UI state (cart drawer/modals) ready for the next phase.

## Database schema

UUID PKs, `created_at`/`updated_at` everywhere, FKs with sensible cascades, indexes on lookup/filter columns.

- `profiles` — id (= auth.users.id), display_name, avatar_url
- `user_roles` — user_id, role enum (`admin`,`customer`) — separate table, `has_role()` security-definer fn
- `categories` — name, slug (unique), description
- `products` — name, slug (unique), description, base_price, category_id, brand, gender, is_active, featured
- `product_variants` — product_id, size, color, sku (unique), stock, price_override
- `product_images` — product_id, url, alt, position, is_primary
- `wishlist` — user_id, product_id (unique pair)
- `reviews` — product_id, user_id, rating (1–5), title, body
- `carts` / `cart_items` — persistent cart (used next phase)
- `orders` / `order_items` — created via Stripe webhook (next phase)

Each table gets explicit GRANTs plus RLS.

## RLS policy model

- Products/variants/images/categories → **public read** (anon + authenticated); writes admin-only via `has_role(auth.uid(),'admin')`.
- Wishlist, carts, orders → **owner-only** (`user_id = auth.uid()`).
- Reviews → public read; insert/update/delete by owner.
- `user_roles` → readable by the user; managed by admin/service role.
- All writes require authentication.

## Auth flow (Supabase)

- Native email/password + Google sign-in via the Lovable broker.
- Integration-managed `_authenticated/route.tsx` gate; admin area gated by `has_role`.
- Server functions use `requireSupabaseAuth`; `attachSupabaseAuth` registered in `start.ts`.

## Frontend architecture (feature-first)

```text
src/
  routes/            home, products, products.$slug, auth, _authenticated/*
  features/          products, cart, wishlist, auth, (orders/checkout/admin later)
  components/        ui (shadcn), layout (header/footer/nav), shared
  hooks/
  lib/               supabase clients, query options, utils
  store/             zustand (cart drawer, modals, mobile nav)
  types/
```

- **Server state** → TanStack Query (`ensureQueryData` in loaders + `useSuspenseQuery`).
- **UI state** → Zustand (cart drawer, modals, theme).
- Data fetching via `createServerFn` (public reads elevated through `supabaseAdmin` scoped by WHERE; owner reads via `requireSupabaseAuth`).

## Design system

- `src/styles.css` tokens in oklch: near-black/white dominant, single accent, large radius scale, elegant shadows.
- Bold display typography hierarchy, generous whitespace.
- Framer Motion: page transitions, hover/scroll micro-interactions, animated product cards.
- Skeleton loaders, lazy-loaded images, responsive across breakpoints.

## Pages built this phase

- **Home** — full-bleed cinematic hero, featured products, category showcase, motion-rich sections.
- **Products** — grid with category/size/price filters, sort, pagination/infinite scroll, skeletons.
- **Product detail** — image gallery, variant + size selector with stock state, add-to-wishlist, reviews summary.
- **Auth** — sign in / sign up (email + Google).

Seed data (sample categories, products, variants, images) so the storefront is populated immediately.

## Technical notes

- `og:image` only on leaf routes; per-route `head()` metadata for SEO.
- Strict TypeScript; every import resolves before build.
- Stripe checkout/webhook, order creation, transactional emails, cart persistence, and the admin dashboard are scoped as the next phases on top of this schema.

## Follow-up phases

1. ✅ **Cart + Stripe checkout (done)** — server-priced Stripe Checkout Session, pending→paid order flow, signed webhook (`/api/public/stripe-webhook`) that confirms payment, decrements stock, and clears the cart. Success page polls order status; account page shows order history.
2. Order tracking detail + built-in transactional emails (order confirmation, shipping, welcome).
3. Admin dashboard (product/inventory/order/category CRUD + analytics).