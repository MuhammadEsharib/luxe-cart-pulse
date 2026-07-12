# Consistent OG images + SEO/security cleanup

## Goal
Product share previews currently point `og:image` directly at `p.primary_image`, which is empty when a product has no image — so previews fall back to nothing. Serve every product a stable, cacheable OG image URL that always resolves (real image or branded fallback), fix the remaining metadata gaps, and clear the security warning so the build is clean.

## 1. Branded fallback OG image
- Generate a 1200×630 branded Swoosh cover image and place it in `public/` (e.g. `public/og-default.jpg`), so it is served at `/og-default.jpg`. This is the guaranteed fallback whenever a product has no primary image.

## 2. Cacheable OG image server route
- Create `src/routes/api/og/product.$slug[.]jpg.ts` — a server route resolving to `/api/og/product/{slug}.jpg`.
- Handler: look up the product's primary image (same source as the product loader). If found, `302` redirect to that image URL; otherwise redirect to `/og-default.jpg`.
- Set `Cache-Control: public, max-age=86400, s-maxage=604800` so crawlers and CDNs cache the result and it never 404s.
- Result: a single consistent URL shape per product that always returns a valid image.

## 3. Absolute, self-referencing product metadata
In `src/routes/products.$slug.tsx`:
- Point `og:image` and add `twitter:image` at the built OG URL: `https://luxe-cart-pulse.lovable.app/api/og/product/{slug}.jpg` (always emitted, no conditional).
- Add `og:url`, `og:type: "product"`, `twitter:card: "summary_large_image"`, `twitter:title`, `twitter:description`.
- Add a self-referencing `<link rel="canonical">` in `links` pointing at the product URL (leaf route only, per canonical rules).
- Use the published domain as the absolute base for these URLs.

## 4. Root metadata tidy
- Leave `__root.tsx` sitewide defaults intact. The root `og:image`/`twitter:image` already use an absolute URL, so product-level tags (which dedupe by property) will correctly override them.

## 5. Security warning
The scanner flags a `SECURITY DEFINER` function executable by signed-in users. The two definer functions are `handle_new_user` (an auth trigger — never meant to be called directly) and `has_role` (the documented RLS helper that must stay callable).
- Add a migration that `REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;` (triggers still fire as table owner). Keep `has_role` as-is since RLS policies require authenticated execute; mark that finding as intended.

## 6. Verify
- Run `tsgo --noEmit` and a production build (`bun run build`) — must exit 0.
- Drive the OG endpoint + a product page via Playwright/curl to confirm the image URL resolves (redirects to a real image, and to the fallback for an image-less product).
- Re-check SEO findings (currently none failing) and confirm the security scan is clean.

## Technical notes
- OG route uses `supabaseAdmin` inside the handler (same pattern as `sitemap[.]xml.ts` and `catalog.functions.ts`), since the products table has no anon grant.
- `src/routeTree.gen.ts` regenerates automatically — not hand-edited.
- Crawlers cache previews; a note will be given that shared links refresh on the platform's own schedule.
