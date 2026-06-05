import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useAuth, signOut } from "@/features/auth/use-auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [{ title: "My Account — Swoosh" }],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          to="/products"
          className="rounded-lg border border-border p-6 transition-colors hover:border-foreground"
        >
          <h3 className="font-semibold">Orders</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Track and review your orders. Order history arrives with checkout.
          </p>
        </Link>
        <Link
          to="/products"
          className="rounded-lg border border-border p-6 transition-colors hover:border-foreground"
        >
          <h3 className="font-semibold">Wishlist</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Items you've saved for later.
          </p>
        </Link>
      </div>

      <Button variant="outline" className="mt-10 rounded-full" onClick={handleSignOut}>
        <LogOut className="mr-2 h-4 w-4" /> Sign Out
      </Button>
    </div>
  );
}
