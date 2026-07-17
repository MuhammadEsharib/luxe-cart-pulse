# Accessibility, Focus Management & Smooth Scroll

Scope stays in the frontend/presentation layer. No business logic, backend, or data changes.

## 1. Accessible Contact & Careers Forms

**`src/routes/contact.tsx`**
- Add Zod schema (name, email, subject, message) with `trim()`, `max()`, and email validation.
- Track per-field errors in state. Wire each input:
  - Associate visible label via `htmlFor` / `id`.
  - `aria-invalid={!!error}`, `aria-describedby="<id>-error <id>-hint"`.
  - Render `<p id="<id>-error" role="alert">` when invalid.
- Add `noValidate` to form, focus first invalid field on submit failure.
- Loading/success announcement: a visually-hidden `role="status" aria-live="polite"` region that reads "Sending message…" → "Message sent. We'll reply within 24 hours."
- Submit button: `aria-busy={submitting}`, `disabled` while submitting, spinner icon `aria-hidden`.
- Keep existing toast, add screen-reader region alongside it.

**`src/routes/careers.tsx`**
- Convert each "Apply" button into a shadcn `Dialog` with a mini application form (name, email, resume URL, cover note) — same Zod + ARIA pattern as Contact.
- Dialog `aria-labelledby` / `aria-describedby` on title/description.
- Same live region for submit status.
- Keyboard: role cards fully reachable via Tab; Enter/Space triggers Apply.

## 2. Focus Trap & Restore on Every Overlay

Audit and align every overlay:

- **Cart drawer** (`src/features/cart/components/cart-drawer.tsx`) — confirm it uses shadcn `Sheet` (Radix Dialog); if it renders a custom `<aside>`, migrate to `Sheet` so Radix handles focus trap + restore. Set `aria-label="Shopping cart"`, ensure the trigger button in the header uses `<SheetTrigger asChild>` so focus returns to it on close.
- **Cart Review Dialog** (`src/features/checkout/components/cart-review-dialog.tsx`) — already shadcn `Dialog`; add `aria-describedby`, ensure the Continue button gets initial focus via `autoFocus` on primary action; verify onOpenChange(false) returns focus to originating "Checkout" button (already handled by Radix — just verify trigger pattern).
- **Header mobile menu** (`src/components/layout/header.tsx`) — if it's a custom disclosure, wrap in shadcn `Sheet` for proper focus trap; add `aria-expanded`, `aria-controls` on the toggle; close on `Escape` (Radix built-in).
- **User menu / any dropdowns** — replace ad-hoc menus with shadcn `DropdownMenu`.
- **New Apply dialog** (careers) — shadcn `Dialog` with same guarantees.

Radix handles focus trap + return-to-trigger automatically; the work is standardizing on Radix primitives and adding the missing ARIA hooks + labels.

## 3. Lenis Smooth Scroll

- `bun add lenis`
- Create `src/components/motion/smooth-scroll.tsx`:
  - Client-only component that instantiates Lenis in `useEffect`, drives `raf`, syncs with Framer Motion's `ScrollTrigger` via `lenis.on('scroll', ScrollTrigger.update)` (or via `useScroll` container ref).
  - Reads `useReducedMotion()` — when `true`, does NOT instantiate Lenis (native scroll preserved for a11y).
  - Cleans up on unmount.
- Mount inside `RootComponent` in `src/routes/__root.tsx` above `<PageTransition>`.
- Anchor links: expose `window.lenis.scrollTo(target)` helper; update in-page anchors (footer links, "back to top") to call it, falling back to `scrollIntoView` when Lenis is disabled.
- CSS: add `html { scroll-behavior: auto }` under Lenis (Lenis manages it), keep existing `prefers-reduced-motion` overrides which already disable smooth scroll.

## 4. Refined Page Transitions

`src/components/motion/page-transition.tsx` already fades + blurs. Improvements:
- Scroll to top on route change (`lenis.scrollTo(0, { immediate: reduced })`) inside a `useEffect` on pathname.
- Slightly stagger enter (children `initial="hidden"` variants) so hero content lifts in after the shell fades — via a `motion.div` variant with `staggerChildren`.
- Ensure `AnimatePresence` `mode="wait"` remains so exits complete before enters (already set).
- Add a top progress bar (`motion.div` bound to `useScroll().scrollYProgress`) as a subtle 2px accent line under the header — reduced-motion users get a static 0-opacity element.

## 5. Verification

- `tsgo --noEmit`
- Playwright: tab through Contact + Careers, screenshot focus rings, submit empty forms → screenshot error state, open cart drawer → Escape → confirm focus back on cart trigger.
- Manual reduced-motion emulation: confirm Lenis disables, transitions collapse to short fade.

## Files touched (est.)

- add: `src/components/motion/smooth-scroll.tsx`, `src/components/a11y/live-region.tsx`, `src/components/motion/scroll-progress.tsx`
- edit: `src/routes/contact.tsx`, `src/routes/careers.tsx`, `src/routes/__root.tsx`, `src/components/motion/page-transition.tsx`, `src/components/layout/header.tsx`, `src/features/cart/components/cart-drawer.tsx`, `src/features/checkout/components/cart-review-dialog.tsx`, `src/styles.css`, `package.json` (Lenis)

No new env vars, no schema changes.
