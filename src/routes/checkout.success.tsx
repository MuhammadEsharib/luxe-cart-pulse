import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { getOrderStatus } from "@/features/checkout/api/checkout.functions";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/checkout/success")({
  validateSearch: (search) =>
    z.object({ order: z.string().uuid().optional() }).parse(search),
  head: () => ({
    meta: [{ title: "Order Confirmed — Swoosh" }],
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const { order } = Route.useSearch();
  const fetchStatus = useServerFn(getOrderStatus);
  const clear = useCartStore((s) => s.clear);
  const [status, setStatus] = useState<string | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    clear();
  }, [clear]);

  useEffect(() => {
    if (!order) {
      setPolling(false);
      return;
    }
    let active = true;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      try {
        const o = await fetchStatus({ data: { orderId: order } });
        if (!active) return;
        if (o) {
          setStatus(o.status);
          setTotal(Number(o.total));
          if (o.status !== "pending" || tries >= 6) {
            setPolling(false);
            return;
          }
        }
      } catch {
        /* keep polling */
      }
      if (active && tries < 6) setTimeout(tick, 2000);
      else if (active) setPolling(false);
    };
    tick();
    return () => {
      active = false;
    };
  }, [order, fetchStatus]);

  const confirmed = status === "paid" || status === "processing";

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
      >
        {polling && !confirmed ? (
          <Loader2 className="h-16 w-16 animate-spin text-muted-foreground" />
        ) : (
          <CheckCircle2 className="h-16 w-16 text-accent" />
        )}
      </motion.div>
      <h1 className="mt-6 font-display text-4xl sm:text-5xl">
        {confirmed ? "Thank you!" : "Order received"}
      </h1>
      <p className="mt-4 text-muted-foreground">
        {confirmed
          ? "Your payment was successful and your order is confirmed."
          : "We're confirming your payment. This page will update shortly."}
      </p>
      {total !== null && (
        <p className="mt-2 text-lg font-semibold">Total {formatPrice(total)}</p>
      )}
      <div className="mt-8 flex gap-3">
        <Button asChild size="lg" className="rounded-full">
          <Link to="/account">View orders</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="rounded-full">
          <Link to="/products">Keep shopping</Link>
        </Button>
      </div>
    </div>
  );
}
