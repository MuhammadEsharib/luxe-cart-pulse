import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CartValidationResult } from "@/features/checkout/api/checkout.functions";

interface CartReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: CartValidationResult | null;
  onConfirm: () => void;
  confirming?: boolean;
}

/**
 * Summarizes inventory auto-adjustments produced by validateCart and asks the
 * user to confirm before redirecting to Stripe.
 */
export function CartReviewDialog({
  open,
  onOpenChange,
  result,
  onConfirm,
  confirming,
}: CartReviewDialogProps) {
  const changed = result
    ? result.lines.filter((l) => l.adjusted !== l.requested)
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>We updated your bag</DialogTitle>
          <DialogDescription>
            Some items changed based on current stock. Review the adjustments before
            continuing to secure checkout.
          </DialogDescription>
        </DialogHeader>

        <ul className="max-h-64 space-y-3 overflow-y-auto text-sm">
          {changed.map((l) => (
            <li
              key={l.variantId}
              className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2"
            >
              <span className="font-medium">{l.productName}</span>
              {l.adjusted === 0 ? (
                <span className="text-destructive">Removed · sold out</span>
              ) : (
                <span className="text-muted-foreground">
                  Qty {l.requested} → <span className="font-semibold text-foreground">{l.adjusted}</span>
                </span>
              )}
            </li>
          ))}
        </ul>

        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => onOpenChange(false)}
            disabled={confirming}
          >
            Keep reviewing
          </Button>
          <Button
            className="rounded-full"
            onClick={onConfirm}
            disabled={confirming}
            autoFocus
            aria-busy={confirming || undefined}
          >
            {confirming ? "Redirecting…" : "Continue to payment"}
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
