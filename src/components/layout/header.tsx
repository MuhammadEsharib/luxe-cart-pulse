import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User as UserIcon } from "lucide-react";
import { useStore } from "zustand";
import { selectCartCount, useCartStore } from "@/store/cart";
import { useAuth } from "@/features/auth/use-auth";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "New", to: "/products" as const, search: { sort: "newest" as const } },
  { label: "Men", to: "/products" as const, search: { gender: "men" as const } },
  { label: "Women", to: "/products" as const, search: { gender: "women" as const } },
  { label: "Kids", to: "/products" as const, search: { gender: "kids" as const } },
  { label: "Story", to: "/our-story" as const, search: {} },
];

export function Header() {
  const count = useStore(useCartStore, selectCartCount);
  const openCart = useCartStore((s) => s.open);
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-border bg-background/75 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto grid h-16 max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            ◆
          </span>
          <span className="font-display text-xl tracking-[0.02em] text-foreground">
            SWOOSH
          </span>
        </Link>

        <nav className="hidden items-center justify-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              search={item.search}
              className="group relative font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1">
          <Link
            to="/products"
            search={{}}
            className="hidden rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            aria-label="Search products"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <Link
            to={user ? "/account" : "/auth"}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Account"
          >
            <UserIcon className="h-[18px] w-[18px]" />
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] font-bold text-accent-foreground">
                {count}
              </span>
            )}
          </button>
          <Link
            to="/products"
            search={{}}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary md:hidden"
            aria-label="Menu"
          >
            <Menu className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
