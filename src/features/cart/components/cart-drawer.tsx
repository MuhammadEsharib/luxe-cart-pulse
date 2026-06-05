import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useStore } from "zustand";
import { selectCartTotal, useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);
  const lines = useCartStore((s) => s.lines);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const total = useStore(useCartStore, selectCartTotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-background shadow-elegant"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="text-lg font-semibold">Your Bag</h2>
              <button
                type="button"
                onClick={close}
                className="rounded-full p-2 transition-colors hover:bg-secondary"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <ShoppingBag className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">Your bag is empty.</p>
                <Button onClick={close} asChild>
                  <Link to="/products">Start shopping</Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                  {lines.map((line) => (
                    <div key={line.variantId} className="flex gap-4">
                      <Link
                        to="/products/$slug"
                        params={{ slug: line.productSlug }}
                        onClick={close}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-md bg-secondary"
                      >
                        {line.image && (
                          <img src={line.image} alt={line.productName} className="h-full w-full object-cover" />
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-2">
                          <p className="font-medium leading-tight">{line.productName}</p>
                          <button
                            type="button"
                            onClick={() => removeLine(line.variantId)}
                            className="text-muted-foreground transition-colors hover:text-destructive"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {line.color} · {line.size}
                        </p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                              className="rounded-full border border-border p-1 transition-colors hover:bg-secondary disabled:opacity-40"
                              disabled={line.quantity <= 1}
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-sm">{line.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                              className="rounded-full border border-border p-1 transition-colors hover:bg-secondary disabled:opacity-40"
                              disabled={line.quantity >= line.maxStock}
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <p className="font-semibold">{formatPrice(line.unitPrice * line.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 border-t border-border px-6 py-5">
                  <div className="flex justify-between text-base font-semibold">
                    <span>Subtotal</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Shipping and taxes calculated at checkout.
                  </p>
                  <Button className="w-full" size="lg" asChild>
                    <Link to="/checkout" onClick={close}>
                      Checkout
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
