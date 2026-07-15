import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { formatPrice } from "@/lib/format";
import type { ProductListItem } from "@/types/catalog";

const genderLabel: Record<string, string> = {
  men: "Men's",
  women: "Women's",
  unisex: "Unisex",
  kids: "Kids'",
};

export function ProductCard({ product, index = 0 }: { product: ProductListItem; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="group block"
      >
        <div className="relative aspect-square overflow-hidden rounded-lg bg-card">
          <div className="absolute inset-0 radial-glow opacity-30 transition-opacity duration-500 group-hover:opacity-60" />
          {product.primary_image ? (
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="relative h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
          {product.featured && (
            <span className="absolute left-3 top-3 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              ● Featured
            </span>
          )}
          {/* Corner ticks */}
          <span className="absolute right-3 top-3 h-3 w-3 border-r border-t border-foreground/30 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-foreground/30 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>
        <div className="mt-4 space-y-1">
          <p className="mono-label">
            / {product.category?.name ?? genderLabel[product.gender]}
          </p>
          <h3 className="font-display text-lg tracking-wide text-foreground">{product.name}</h3>
          <p className="font-mono text-sm text-muted-foreground">{genderLabel[product.gender]}</p>
          <p className="pt-1 font-mono text-sm text-foreground">{formatPrice(product.base_price)}</p>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-lg bg-card" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-1/3 rounded bg-card" />
        <div className="h-4 w-2/3 rounded bg-card" />
        <div className="h-4 w-1/4 rounded bg-card" />
      </div>
    </div>
  );
}
