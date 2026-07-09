import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";
import { useAuth } from "@/features/auth/use-auth";
import {
  createCheckoutSession,
  validateCart,
  type CartValidationResult,
} from "@/features/checkout/api/checkout.functions";
import { saveCart } from "@/features/cart/api/cart.functions";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/error-boundary";
import { CartReviewDialog } from "@/features/checkout/components/cart-review-dialog";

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
  const persistCart = useServerFn(saveCart);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const [submitting, setSubmitting] = useState(false);
  const [reviewResult, setReviewResult] = useState<CartValidationResult | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  /** Reconcile local + server cart to a validation result. */
  async function reconcile(result: CartValidationResult) {
    for (const line of result.lines) {
      if (line.adjusted === 0) {
        removeLine(line.variantId);
      } else if (line.adjusted !== line.requested) {
        setQuantity(line.variantId, line.adjusted);
      }
    }
    // Persist the reconciled quantities so the server cart matches the UI.
    const nextLines = useCartStore.getState().lines;
    try {
      await persistCart({
        data: {
          items: nextLines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        },
      });
    } catch {
      /* non-fatal: local cart is still correct */
    }
  }

  /** Create the Stripe session from the current cart and redirect. */
  async function redirectToStripe() {
    const current = useCartStore.getState().lines;
    if (current.length === 0) {
      toast.error("Your bag is empty.");
      return;
    }
    const { url } = await startCheckout({
      data: {
        items: current.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        origin: window.location.origin,
      },
    });
    window.location.href = url;
  }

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
        await reconcile(result);
        setReviewResult(result);
        setReviewOpen(true);
        toast.warning("Your bag was updated to match available stock.");
        setSubmitting(false);
        return;
      }

      await redirectToStripe();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout.");
      setSubmitting(false);
    }
  }

  /** Called from the review dialog after the user confirms adjustments. */
  async function handleConfirmReview() {
    setSubmitting(true);
    try {
      // Re-validate in case stock shifted while the dialog was open.
      const current = useCartStore.getState().lines;
      const result = await checkStock({
        data: {
          items: current.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        },
      });
      if (!result.ok) {
        await reconcile(result);
        setReviewResult(result);
        toast.warning("Stock changed again — please review the updated bag.");
        setSubmitting(false);
        return;
      }
      setReviewOpen(false);
      await redirectToStripe();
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
                    <img src={l.image} alt={l.productName} className="h-full w-full object-cover" />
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

      <CartReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        result={reviewResult}
        onConfirm={handleConfirmReview}
        confirming={submitting}
      />
    </div>
  );
}
