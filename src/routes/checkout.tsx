import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";
import { useAuth } from "@/features/auth/use-auth";
import {
  createCheckoutSession,
  validateCart,
} from "@/features/checkout/api/checkout.functions";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/error-boundary";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout — Swoosh" }],
  }),
  component: () => (
    <ErrorBoundary label="checkout">
      <CheckoutPage />
    </ErrorBoundary>
  ),
});

function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const lines = useCartStore((s) => s.lines);
  const total = lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0);
  const startCheckout = useServerFn(createCheckoutSession);
  const checkStock = useServerFn(validateCart);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const [submitting, setSubmitting] = useState(false);

  async function handlePay() {
    if (!user) return;
    setSubmitting(true);
    try {
      // Atomic pre-flight inventory check before creating the Stripe session.
      const result = await checkStock({
        data: {
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        },
      });

      if (!result.ok) {
        // Reconcile the cart to the live inventory and notify the user.
        for (const line of result.lines) {
          if (line.adjusted === 0) {
            removeLine(line.variantId);
          } else if (line.adjusted !== line.requested) {
            setQuantity(line.variantId, line.adjusted);
          }
        }
        const removedCount = result.removed.length;
        const reducedCount = result.lines.filter(
          (l) => l.adjusted > 0 && l.adjusted !== l.requested,
        ).length;
        const parts: string[] = [];
        if (reducedCount > 0)
          parts.push(`${reducedCount} item${reducedCount > 1 ? "s" : ""} reduced to available stock`);
        if (removedCount > 0)
          parts.push(`${removedCount} sold-out item${removedCount > 1 ? "s" : ""} removed`);
        toast.warning("Your bag was updated", {
          description: `${parts.join(" · ")}. Please review before paying.`,
        });
        setSubmitting(false);
        return;
      }

      const { url } = await startCheckout({
        data: {
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
          origin: window.location.origin,
        },
      });
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Checkout</h1>
      {lines.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          Your bag is empty.{" "}
          <Link to="/products" className="underline">
            Continue shopping
          </Link>
          .
        </p>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="divide-y divide-border rounded-lg border border-border">
            {lines.map((l) => (
              <div key={l.variantId} className="flex items-center gap-4 p-4">
                <div className="h-16 w-16 overflow-hidden rounded bg-secondary">
                  {l.image && (
                    <img
                      src={l.image}
                      alt={l.productName}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{l.productName}</p>
                  <p className="text-sm text-muted-foreground">
                    {l.color} · {l.size} · Qty {l.quantity}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(l.unitPrice * l.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          {loading ? null : user ? (
            <Button
              size="lg"
              className="w-full rounded-full"
              disabled={submitting}
              onClick={handlePay}
            >
              {submitting ? "Redirecting to secure checkout…" : `Pay ${formatPrice(total)}`}
            </Button>
          ) : (
            <div className="space-y-3 rounded-lg border border-dashed border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">
                Please sign in to complete your purchase.
              </p>
              <Button
                size="lg"
                className="w-full rounded-full"
                onClick={() => router.navigate({ to: "/auth" })}
              >
                Sign in to checkout
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
