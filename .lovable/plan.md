# Premium Redesign — Swoosh v2 (Voxelo/YLEM-inspired)

## Direction
Voxelo, YLEM, and the reference video share the same DNA: **near-black canvas, silvery chrome type, a single mono/tech accent, huge product hero, and slow cinematic motion**. The current Swoosh site is bright/white and Nike-generic. We'll flip it to a premium, editorial, dark aesthetic — while keeping every route, cart, checkout, and auth flow untouched.

Scope: **presentation only** (design tokens, layout, motion, typography, imagery treatment). No changes to business logic, Supabase, checkout, cart, or product data.

## 1. Design system overhaul (`src/styles.css`)
- Flip default theme to **dark-first**. New tokens:
  - `--background`: near-black `oklch(0.08 0 0)`
  - `--foreground`: warm off-white `oklch(0.96 0 0)`
  - `--card`, `--popover`: `oklch(0.11 0 0)`
  - `--muted`: `oklch(0.16 0 0)`, `--muted-foreground`: `oklch(0.62 0 0)`
  - `--border`: `oklch(1 0 0 / 8%)`
  - **Accent**: single tech-orange `oklch(0.72 0.19 42)` (Voxelo mono-terminal cue) — used sparingly for CTA/status dots only
  - New: `--chrome`: silvery gradient token used for hero display type
- New shadow tokens: `--shadow-glow` (accent bloom), `--shadow-deep` (heavy elevation).
- Add `@utility text-chrome` (metallic gradient clip on display type — YLEM effect).
- Add `@utility grain` (subtle SVG noise overlay ::after).
- Keep light-mode variables intact under `.light` for optional toggle later; ship dark as default.

## 2. Typography
Load via `<link>` in `__root.tsx` head:
- **Display**: `Anton` or `Bebas Neue` — condensed, heavy, uppercase (YLEM/editorial energy)
- **Body**: `Inter` (already implicit) tightened tracking
- **Mono**: `JetBrains Mono` — used for eyebrow labels, price ticks, small captions (Voxelo terminal cue)
Update `--font-display`, add `--font-mono`. Replace ad-hoc `.font-display` with the new stack.

## 3. Global chrome (Header / Footer)
- **Header**: transparent over hero, then solid `bg-background/80 backdrop-blur` on scroll. Thin 1px bottom border in `--border`. Mono-cased nav links with hover underline reveal. Cart button becomes a minimal icon + count pill.
- **Footer**: dense editorial grid — mono column headings, large wordmark "SWOOSH" clipped in chrome gradient at bottom, marquee of taglines above.

## 4. Home page (`src/routes/index.tsx`) — cinematic
- **Hero**: full-viewport dark stage. Left: eyebrow mono label ("FW26 / DROP 01"), massive condensed headline "MOVE WITH PURPOSE" split into lines with Framer Motion stagger + `text-chrome`. Right: product image floating on a radial glow (`--shadow-glow`), slow parallax on scroll. Bottom-left corner: mono status line (blinking accent caret) mirroring Voxelo's "CREATING THE 3D LAYER…".
- **Marquee strip**: infinite scroll of category words in condensed display type (reuse existing `marquee-track`).
- **Featured products**: switch from generic grid to **editorial zigzag**: alternating image/copy rows, each with a mono index (01 / 02 / 03), condensed title, spec list, and "ADD TO BAG" ghost button.
- **Category tiles**: 3-up bento with hover video-like scale + label slide-in.
- **Manifesto section**: full-bleed dark, oversized quote in chrome gradient, small mono attribution.
- All sections use Framer Motion `whileInView` with 0.6-0.9s ease-out, y-offset 40px, staggered children.

## 5. Product listing (`src/routes/products.index.tsx`)
- Sticky filter sidebar with mono labels, minimal checkboxes, accent-underlined active state.
- Grid: keep count but restyle cards — square dark tile, product floats, price in mono, category eyebrow uppercase. Hover: image scale + accent corner tick reveal.

## 6. Product detail (`src/routes/products.$slug.tsx`)
- Split-screen: left large gallery on dark stage with radial glow behind primary image; right column sticky with mono breadcrumb, condensed title, price in mono, size grid (square chips, accent border on select), variant color dots, single primary CTA "ADD TO BAG" (accent hover glow), description in serif-adjacent body, spec table in mono rows.
- Preserve existing loader, variant logic, add-to-cart handler.

## 7. Content pages (Our Story / Sustainability / Careers / Press / Contact)
Adopt the same editorial dark template: mono eyebrow, oversized condensed headline, one-column long-form body with pull quotes, imagery in dark frames. Contact form: minimal underline inputs, accent submit.

## 8. Cart drawer & Checkout / Auth / Account
Restyle only — dark surface, mono labels, chrome accents. All logic (cart-sync, validateCart, cart-review-dialog, Stripe redirect, Supabase auth) untouched.

## 9. Motion library
- Continue with `framer-motion` (already installed).
- Add `useScroll`/`useTransform` parallax for hero image + manifesto.
- Global page-mount fade (`AnimatePresence` around `<Outlet />`) with 300ms cross-fade.
- Respect `prefers-reduced-motion`: wrap motion variants in a hook that returns static values when reduced.

## 10. Imagery
- No new product photography. Overlay all product images with a subtle radial dark vignette via CSS to unify tone against the new dark canvas.
- Update `og-default.jpg` to a dark chrome version regenerated at 1200×630 to match the new brand.
- Update `__root.tsx` sitewide `og:image` + `twitter:image` to point at the new dark cover.

## 11. What stays exactly the same
- Route tree, file names, loaders, server functions.
- Supabase schema, RLS, migrations.
- Cart store, checkout flow, cart-review-dialog logic, Stripe.
- Auth, account, order emails.
- Sitemap, robots, OG image redirect route.
- SEO metadata structure (only copy of default title/description may tighten).

## 12. Verification
- `tsgo --noEmit` clean.
- Production build clean.
- Playwright: screenshot home / products / product detail / checkout at 1280×1800 to confirm dark theme, chrome type, hero motion baseline, and that add-to-cart + checkout still function end-to-end.
- Lighthouse spot-check on home: contrast (dark bg vs foreground token ≥ AA), reduced-motion honored.

## Deliverables (files touched)
- Edit: `src/styles.css`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routes/products.index.tsx`, `src/routes/products.$slug.tsx`, `src/routes/our-story.tsx`, `src/routes/sustainability.tsx`, `src/routes/careers.tsx`, `src/routes/press.tsx`, `src/routes/contact.tsx`, `src/routes/checkout.tsx`, `src/routes/checkout.success.tsx`, `src/routes/account.tsx`, `src/routes/auth.tsx`, `src/components/layout/header.tsx`, `src/components/layout/footer.tsx`, `src/features/cart/components/cart-drawer.tsx`, `src/features/products/components/product-card.tsx`, `src/features/checkout/components/cart-review-dialog.tsx`.
- Create: `src/components/motion/reveal.tsx` (shared in-view reveal wrapper), `src/components/marquee.tsx` (reusable), `src/hooks/use-reduced-motion.ts`.
- Regenerate: `public/og-default.jpg` (dark chrome version).
- No new dependencies (framer-motion already present).
