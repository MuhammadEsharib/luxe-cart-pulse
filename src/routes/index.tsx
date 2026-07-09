import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  categoriesQueryOptions,
  featuredProductsQueryOptions,
} from "@/features/products/api/queries";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/features/products/components/product-card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Swoosh — Move With Purpose" },
      {
        name: "description",
        content:
          "Shop performance running, basketball, training, and lifestyle footwear. Engineered for athletes, designed for everyone.",
      },
      { property: "og:title", content: "Swoosh — Move With Purpose" },
      {
        property: "og:description",
        content: "Shop performance running, basketball, training, and lifestyle footwear. Engineered for athletes, designed for everyone.",
      },
      {
        property: "og:image",
        content:
          "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1200&q=80",
      },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(featuredProductsQueryOptions());
    context.queryClient.ensureQueryData(categoriesQueryOptions());
  },
  component: Home,
  errorComponent: () => (
    <div className="mx-auto max-w-7xl px-6 py-24 text-center text-muted-foreground">
      Something went wrong loading the homepage.
    </div>
  ),
});

function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <FeaturedSection />
      <CategoryGrid />
      <CtaBanner />
    </>
  );
}

function Hero() {
  return (
    <section className="relative h-[88vh] min-h-[560px] w-full overflow-hidden bg-foreground">
      <img
        src="https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1600&q=80"
        alt="Athlete wearing performance sneakers"
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-20 sm:px-6">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-sm font-semibold uppercase tracking-[0.3em] text-background"
        >
          Just Dropped
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display mt-3 max-w-3xl text-6xl text-background sm:text-8xl"
        >
          Move With Purpose
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-5 max-w-lg text-lg text-background/90"
        >
          Engineered for athletes. Designed for everyone. Discover the gear built
          to take you further.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Button size="lg" className="rounded-full px-8" asChild>
            <Link to="/products" search={{ sort: "newest" }}>
              Shop New Arrivals
            </Link>
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full px-8"
            asChild
          >
            <Link to="/products" search={{ gender: "men" }}>
              Explore Men
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["RUN", "TRAIN", "BALL", "STYLE", "WIN", "REPEAT"];
  const items = [...words, ...words, ...words];
  return (
    <div className="overflow-hidden border-y border-border bg-foreground py-4">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {items.map((w, i) => (
          <span
            key={i}
            className="font-display text-2xl text-background/90"
          >
            {w} <span className="text-accent">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function FeaturedSection() {
  const { data: products } = useSuspenseQuery(featuredProductsQueryOptions());
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-4xl sm:text-5xl">Featured</h2>
        <Link
          to="/products"
          search={{ sort: "newest" }}
          className="group inline-flex items-center gap-1 text-sm font-medium"
        >
          Shop all
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
        {products.length === 0
          ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </section>
  );
}

function CategoryGrid() {
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions());
  const images: Record<string, string> = {
    running: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80",
    basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=900&q=80",
    lifestyle: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=900&q=80",
    training: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900&q=80",
  };
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <h2 className="font-display text-4xl sm:text-5xl">Shop By Sport</h2>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.05 }}
          >
            <Link
              to="/products"
              search={{ category: cat.slug }}
              className="group relative block aspect-[3/4] overflow-hidden rounded-lg bg-secondary"
            >
              <img
                src={cat.image_url ?? images[cat.slug] ?? images.lifestyle}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="font-display text-3xl text-background">{cat.name}</h3>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-background">
                  Shop now <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function CtaBanner() {
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl bg-foreground px-8 py-20 text-center">
        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="font-display text-4xl text-background sm:text-6xl">
            Become A Member
          </h2>
          <p className="mt-4 text-background/80">
            Sign up for free. Join the community for exclusive drops, members-only
            products, and faster checkout.
          </p>
          <Button size="lg" variant="secondary" className="mt-8 rounded-full px-8" asChild>
            <Link to="/auth">Join Us</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
