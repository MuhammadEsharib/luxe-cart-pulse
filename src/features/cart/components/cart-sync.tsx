import { useEffect, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useStore } from "zustand";
import { useAuth } from "@/features/auth/use-auth";
import { useCartStore, type CartLine } from "@/store/cart";
import { getCart, saveCart } from "@/features/cart/api/cart.functions";

function mergeLines(local: CartLine[], remote: CartLine[]): CartLine[] {
  const map = new Map<string, CartLine>();
  for (const l of remote) map.set(l.variantId, { ...l });
  for (const l of local) {
    const existing = map.get(l.variantId);
    if (existing) {
      existing.quantity = Math.min(existing.maxStock, existing.quantity + l.quantity);
    } else {
      map.set(l.variantId, { ...l });
    }
  }
  return Array.from(map.values());
}

/**
 * Keeps the persistent (DB) cart in sync with the local cart for signed-in
 * users. On sign-in it merges the guest cart with the saved cart; afterwards it
 * pushes local changes back to the server (debounced).
 */
export function CartSync() {
  const { user, loading } = useAuth();
  const lines = useCartStore((s) => s.lines);
  const replaceLines = useStore(useCartStore, (s) => s.replaceLines);
  const loadCart = useServerFn(getCart);
  const persistCart = useServerFn(saveCart);

  const hydratedFor = useRef<string | null>(null);
  const ready = useRef(false);

  // On sign-in, merge the guest cart with the saved cart.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      hydratedFor.current = null;
      ready.current = false;
      return;
    }
    if (hydratedFor.current === user.id) return;
    hydratedFor.current = user.id;
    ready.current = false;

    (async () => {
      try {
        const remote = await loadCart();
        const local = useCartStore.getState().lines;
        const merged = mergeLines(local, remote);
        replaceLines(merged);
        await persistCart({
          data: {
            items: merged.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
          },
        });
      } catch {
        /* non-fatal: fall back to local cart */
      } finally {
        ready.current = true;
      }
    })();
  }, [user, loading, loadCart, persistCart, replaceLines]);

  // Push local changes to the server (debounced) once hydrated.
  useEffect(() => {
    if (!user || !ready.current) return;
    const t = setTimeout(() => {
      persistCart({
        data: {
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        },
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [lines, user, persistCart]);

  return null;
}
