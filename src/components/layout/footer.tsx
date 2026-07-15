import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", to: "/products" as const },
      { label: "Running", to: "/products" as const },
      { label: "Basketball", to: "/products" as const },
      { label: "Lifestyle", to: "/products" as const },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Order Status", to: "/account" as const },
      { label: "Contact", to: "/contact" as const },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", to: "/our-story" as const },
      { label: "Careers", to: "/careers" as const },
      { label: "Sustainability", to: "/sustainability" as const },
      { label: "Press", to: "/press" as const },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border bg-background">
      {/* Marquee tagline strip */}
      <div className="overflow-hidden border-b border-border py-6">
        <div className="marquee-track flex w-max gap-16 whitespace-nowrap">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="font-display text-[clamp(2rem,4vw,3.5rem)] text-chrome"
            >
              MOVE WITH PURPOSE
              <span className="mx-6 text-accent">●</span>
              ENGINEERED FOR ATHLETES
              <span className="mx-6 text-accent">●</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-16 sm:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2 md:col-span-2">
            <p className="mono-label">/ FW26 Collection</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Precision-engineered footwear for those who move with intent.
              Designed in-house, built to endure.
            </p>
            <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              System online
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mono-label">/ {col.title}</h4>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-foreground/80 transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Swoosh Labs</p>
          <p>Precision · Motion · Craft</p>
        </div>

        {/* Massive chrome wordmark */}
        <div className="pointer-events-none mt-10 select-none overflow-hidden">
          <h2 className="font-display text-chrome text-[clamp(4rem,18vw,16rem)] leading-none tracking-tight">
            SWOOSH
          </h2>
        </div>
      </div>
    </footer>
  );
}
