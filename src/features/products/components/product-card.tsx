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
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="group block"
      >
        <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary">
          {product.primary_image ? (
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
          {product.featured && (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
              Featured
            </span>
          )}
        </div>
        <div className="mt-4 space-y-1">
          <p className="text-xs uppercase tracking-wide text-accent">
            {product.category?.name ?? genderLabel[product.gender]}
          </p>
          <h3 className="font-semibold leading-tight text-foreground">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{genderLabel[product.gender]} Shoe</p>
          <p className="pt-1 font-semibold text-foreground">{formatPrice(product.base_price)}</p>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-lg bg-secondary" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-1/3 rounded bg-secondary" />
        <div className="h-4 w-2/3 rounded bg-secondary" />
        <div className="h-4 w-1/4 rounded bg-secondary" />
      </div>
    </div>
  );
}
