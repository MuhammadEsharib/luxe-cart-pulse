# Complete the Swoosh store: cart persistence, review modal & company pages

## 1. Persist reconciled cart back to the backend

Currently `handlePay()` in `src/routes/checkout.tsx` adjusts the Zustand store when `validateCart` reports differences, but it doesn't push those adjusted quantities to the DB — the debounced `CartSync` effect only runs from the cart drawer context, not the checkout page, so the server cart can stay out of sync.

- After reconciling the store, explicitly call `saveCart` (already exists in `src/features/cart/api/cart.functions.ts`) with the final adjusted lines so DB quantities match what the user reviewed.
- Wire `saveCart` via `useServerFn` in the checkout component.

## 2. Cart review / confirmation modal

Add a modal that summarizes inventory auto-adjustments and requires explicit confirmation before the Stripe redirect.

- New component `src/features/checkout/components/cart-review-dialog.tsx` built on the existing `src/components/ui/dialog.tsx`.
- Flow in `checkout.tsx`:
  1. User clicks Pay → run `validateCart`.
  2. If `ok` is false: apply adjustments to the store, persist via `saveCart`, then open the review dialog listing each changed line (reduced quantities and removed sold-out items with before/after numbers). No auto-redirect.
  3. Dialog has "Continue to payment" (re-validates, then calls `createCheckoutSession` and redirects) and "Keep reviewing" (closes).
  4. If `ok` is true on the first check: proceed straight to Stripe (optionally a lightweight confirm step — will keep the direct path to avoid friction unless changes exist).
- Replace the current inline `toast.warning` reconciliation with the dialog, keeping a toast only as a secondary signal.

## 3. Company/content pages

Create real, filled-out routes and fix the footer links that currently point to `/` or `/products`.

New route files under `src/routes/`, each with proper `head()` metadata (title, description, og tags) and semantic content:
- `contact.tsx` — `/contact`: intro, contact methods (email/phone/hours), and a simple contact form (client-side; submit shows a success toast — no backend unless you want messages stored).
- `our-story.tsx` — `/our-story`: brand narrative, mission, milestones.
- `careers.tsx` — `/careers`: culture blurb, benefits, sample open roles list.
- `sustainability.tsx` — `/sustainability`: commitments, materials, goals.
- `press.tsx` — `/press`: press releases list, media contact, brand assets note.

Then update `src/components/layout/footer.tsx` so About column links go to `/our-story`, `/careers`, `/sustainability`, `/press`, and Help → Contact goes to `/contact`.

## 4. Polish & verify

- Ensure all pages render inside existing Header/Footer layout and match the current design tokens (font-display headings, muted-foreground body, rounded-full buttons).
- Run `tsgo --noEmit` and a production build; drive the checkout + new pages via Playwright to confirm no runtime errors.

## Technical notes
- `saveCart` and `validateCart` already exist; no new server functions or DB schema changes needed.
- Contact form is presentation-only by default (toast on submit). If you'd like messages actually stored/emailed, tell me and I'll add a `contact_messages` table + server function or a Resend email.
</content>
<summary>Persist reconciled cart to backend, add a cart-review confirmation modal before Stripe, and build out Contact/Our Story/Careers/Sustainability/Press pages with fixed footer links.</summary>
</invoke>
