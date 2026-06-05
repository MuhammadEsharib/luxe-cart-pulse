import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New & Featured", to: "/products" as const },
      { label: "Running", to: "/products" as const },
      { label: "Basketball", to: "/products" as const },
      { label: "Lifestyle", to: "/products" as const },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Order Status", to: "/account" as const },
      { label: "Shipping", to: "/products" as const },
      { label: "Returns", to: "/products" as const },
      { label: "Contact", to: "/products" as const },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Story", to: "/" as const },
      { label: "Careers", to: "/" as const },
      { label: "Sustainability", to: "/" as const },
      { label: "Press", to: "/" as const },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="font-display text-3xl">SWOOSH</span>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Engineered for athletes. Designed for everyone. Move with purpose.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold uppercase tracking-wide text-foreground">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Swoosh. All rights reserved.</p>
          <p>Built on Lovable Cloud.</p>
        </div>
      </div>
    </footer>
  );
}
