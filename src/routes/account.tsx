import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Package } from "lucide-react";
import { useAuth, signOut } from "@/features/auth/use-auth";
import { listMyOrders } from "@/features/checkout/api/checkout.functions";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [{ title: "My Account — Swoosh" }],
  }),
  component: AccountPage,
});

const statusStyles: Record<string, string> = {
  paid: "bg-accent/15 text-accent",
  processing: "bg-accent/15 text-accent",
  shipped: "bg-accent/15 text-accent",
  delivered: "bg-accent/15 text-accent",
  cancelled: "bg-destructive/10 text-destructive",
  refunded: "bg-muted text-muted-foreground",
};

function AccountPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchOrders = useServerFn(listMyOrders);

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => fetchOrders(),
    enabled: !!user,
  });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center text-muted-foreground">
        Loading…
      </div>
    );
  }
  if (!user) return null;

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">My Account</h1>
      <p className="mt-2 text-muted-foreground">{user.email}</p>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Order History</h2>
        {ordersLoading ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading orders…</p>
        ) : !orders || orders.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-10 text-center">
            <Package className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">You have no orders yet.</p>
            <Button asChild className="rounded-full">
              <Link to="/products">Start shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-lg border border-border p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(o.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      #{o.id.slice(0, 8)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[o.status] ?? "bg-secondary text-foreground"
                    }`}
                  >
                    {o.status}
                  </span>
                </div>
                <div className="mt-4 divide-y divide-border border-t border-border">
                  {o.items.map((it, i) => (
                    <div key={i} className="flex justify-between py-2 text-sm">
                      <span>
                        {it.product_name}
                        {it.variant_label ? ` · ${it.variant_label}` : ""} × {it.quantity}
                      </span>
                      <span>{formatPrice(it.unit_price * it.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Button variant="outline" className="mt-10 rounded-full" onClick={handleSignOut}>
        <LogOut className="mr-2 h-4 w-4" /> Sign Out
      </Button>
    </div>
  );
}
