import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Star, Truck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { productDetailQueryOptions } from "@/features/products/api/queries";
import { useCartStore } from "@/store/cart";
import { useAuth } from "@/features/auth/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ProductVariant } from "@/types/catalog";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(
      productDetailQueryOptions(params.slug),
    );
    if (!product) throw notFound();
    return { product };
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.product;
    const SITE = "https://luxe-cart-pulse.lovable.app";
    const pageUrl = `${SITE}/products/${params.slug}`;
    const ogImage = `${SITE}/api/og/product/${params.slug}.jpg`;
    if (!p) {
      return {
        meta: [{ title: "Product — Swoosh" }, { name: "robots", content: "noindex" }],
      };
    }
    const description = p.description?.slice(0, 155) ?? `Shop the ${p.name} at Swoosh.`;
    const title = `${p.name} — Swoosh`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: pageUrl },
        { property: "og:image", content: ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
      links: [{ rel: "canonical", href: pageUrl }],
    };
  },

  component: ProductDetailPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="font-display text-4xl">Product not found</h1>
      <p className="mt-3 text-muted-foreground">
        This product may have been removed or is no longer available.
      </p>
      <Button className="mt-6" asChild>
        <Link to="/products">Back to shop</Link>
      </Button>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center text-muted-foreground">
      Failed to load product.
    </div>
  ),
  pendingComponent: () => (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <Skeleton className="aspect-square rounded-lg" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  ),
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productDetailQueryOptions(slug));
  const addLine = useCartStore((s) => s.addLine);
  const { user } = useAuth();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  if (!product) return null;

  const price = selectedVariant?.price_override ?? product.base_price;
  const inStock = selectedVariant ? selectedVariant.stock > 0 : true;

  const handleAdd = () => {
    if (!selectedVariant) {
      toast.error("Please select a size first.");
      return;
    }
    if (selectedVariant.stock <= 0) {
      toast.error("That size is out of stock.");
      return;
    }
    addLine({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      size: selectedVariant.size,
      color: selectedVariant.color,
      unitPrice: price,
      image: product.primary_image,
      quantity: 1,
      maxStock: selectedVariant.stock,
    });
    toast.success("Added to bag");
  };

  const handleWishlist = async () => {
    if (!user) {
      toast.error("Please sign in to save items.");
      return;
    }
    const { error } = await supabase
      .from("wishlist")
      .upsert({ user_id: user.id, product_id: product.id }, { onConflict: "user_id,product_id" });
    if (error) toast.error("Could not save to wishlist.");
    else toast.success("Saved to wishlist");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <nav className="mb-8 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-foreground">Shop</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="space-y-4">
          <motion.div
            key={activeImage}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-square overflow-hidden rounded-lg bg-card"
          >
            <div className="absolute inset-0 radial-glow opacity-60" />
            {product.images[activeImage]?.url ? (
              <img
                src={product.images[activeImage].url}
                alt={product.images[activeImage].alt ?? product.name}
                className="relative h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No image
              </div>
            )}
            <span className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              / {String(activeImage + 1).padStart(2, "0")} — {String(product.images.length || 1).padStart(2, "0")}
            </span>
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "h-20 w-20 overflow-hidden rounded-md border transition-colors",
                    activeImage === i ? "border-accent" : "border-border hover:border-foreground/40",
                  )}
                >
                  <img src={img.url} alt={img.alt ?? ""} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {product.category && (
            <p className="mono-label">/ {product.category.name}</p>
          )}
          <h1 className="font-display mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95]">
            {product.name}
          </h1>
          <div className="mt-4 flex items-center gap-4">
            <p className="font-mono text-xl text-foreground">{formatPrice(price)}</p>
            {product.reviews.count > 0 && (
              <span className="flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                {product.reviews.average} ({product.reviews.count})
              </span>
            )}
          </div>

          {product.description && (
            <p className="mt-8 max-w-md leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="mono-label">/ Select size</h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                US
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {product.variants.map((v) => {
                const disabled = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedVariant(v)}
                    className={cn(
                      "rounded-md border py-3 font-mono text-sm transition-all",
                      selectedVariant?.id === v.id
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border hover:border-foreground/40",
                      disabled && "cursor-not-allowed text-muted-foreground line-through opacity-40 hover:border-border",
                    )}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
              <p className="mt-3 font-mono text-xs uppercase tracking-wider text-accent">
                ● Only {selectedVariant.stock} left
              </p>
            )}
          </div>

          <div className="mt-10 flex flex-col gap-3">
            <Button
              size="lg"
              className="rounded-full font-mono text-[11px] uppercase tracking-[0.24em]"
              onClick={handleAdd}
              disabled={!inStock}
            >
              {inStock ? "Add to bag" : "Out of stock"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full font-mono text-[11px] uppercase tracking-[0.24em]"
              onClick={handleWishlist}
            >
              <Heart className="mr-2 h-4 w-4" /> Save
            </Button>
          </div>

          <div className="mt-10 space-y-3 border-t border-border pt-6 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <p className="flex items-center gap-2">
              <Truck className="h-3.5 w-3.5" /> Free shipping over $50
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw className="h-3.5 w-3.5" /> 30-day free returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
