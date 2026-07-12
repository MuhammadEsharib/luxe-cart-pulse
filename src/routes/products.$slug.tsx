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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>{" "}
        / <Link to="/products" className="hover:text-foreground">Shop</Link> /{" "}
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <motion.div
            key={activeImage}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="aspect-square overflow-hidden rounded-lg bg-secondary"
          >
            {product.images[activeImage]?.url ? (
              <img
                src={product.images[activeImage].url}
                alt={product.images[activeImage].alt ?? product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No image
              </div>
            )}
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "h-20 w-20 overflow-hidden rounded-md border-2 transition-colors",
                    activeImage === i ? "border-foreground" : "border-transparent",
                  )}
                >
                  <img src={img.url} alt={img.alt ?? ""} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.category && (
            <p className="text-sm uppercase tracking-wide text-accent">
              {product.category.name}
            </p>
          )}
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3">
            <p className="text-2xl font-semibold">{formatPrice(price)}</p>
            {product.reviews.count > 0 && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-accent text-accent" />
                {product.reviews.average} ({product.reviews.count})
              </span>
            )}
          </div>

          {product.description && (
            <p className="mt-6 leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide">
                Select Size
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {product.variants.map((v) => {
                const disabled = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedVariant(v)}
                    className={cn(
                      "rounded-md border py-3 text-sm font-medium transition-colors",
                      selectedVariant?.id === v.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground",
                      disabled && "cursor-not-allowed text-muted-foreground line-through opacity-50 hover:border-border",
                    )}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
              <p className="mt-3 text-sm text-accent">
                Only {selectedVariant.stock} left in stock.
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Button size="lg" className="rounded-full" onClick={handleAdd} disabled={!inStock}>
              {inStock ? "Add to Bag" : "Out of Stock"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full"
              onClick={handleWishlist}
            >
              <Heart className="mr-2 h-4 w-4" /> Favorite
            </Button>
          </div>

          <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4" /> Free shipping on orders over $50
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" /> Free 30-day returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
