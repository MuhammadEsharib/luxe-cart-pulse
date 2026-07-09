import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User as UserIcon } from "lucide-react";
import { useStore } from "zustand";
import { selectCartCount, useCartStore } from "@/store/cart";
import { useAuth } from "@/features/auth/use-auth";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "New & Featured", to: "/products" as const, search: { sort: "newest" as const } },
  { label: "Men", to: "/products" as const, search: { gender: "men" as const } },
  { label: "Women", to: "/products" as const, search: { gender: "women" as const } },
  { label: "Kids", to: "/products" as const, search: { gender: "kids" as const } },
];

export function Header() {
  const count = useStore(useCartStore, selectCartCount);
  const openCart = useCartStore((s) => s.open);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-2xl tracking-tight">SWOOSH</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              search={item.search}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            to="/products"
            className="hidden rounded-full p-2 text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            aria-label="Search products"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            to={user ? "/account" : "/auth"}
            className="rounded-full p-2 text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Account"
          >
            <UserIcon className="h-5 w-5" />
          </Link>
          <Link
            to="/account"
            className="hidden rounded-full p-2 text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative rounded-full p-2 text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span
                className={cn(
                  "absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full",
                  "bg-accent px-1 text-[10px] font-bold text-accent-foreground",
                )}
              >
                {count}
              </span>
            )}
          </button>
          <Link
            to="/products"
            className="rounded-full p-2 text-foreground/80 transition-colors hover:bg-secondary md:hidden"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
