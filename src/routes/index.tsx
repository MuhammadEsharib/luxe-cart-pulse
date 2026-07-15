import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  categoriesQueryOptions,
  featuredProductsQueryOptions,
} from "@/features/products/api/queries";
import { formatPrice } from "@/lib/format";
import { Reveal } from "@/components/motion/reveal";
import heroSneaker from "@/assets/hero-sneaker.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Swoosh — Precision Forged In Motion" },
      {
        name: "description",
        content:
          "Performance footwear engineered for athletes and crafted for everyone. Explore the FW26 collection.",
      },
      { property: "og:title", content: "Swoosh — Precision Forged In Motion" },
      {
        property: "og:description",
        content:
          "Performance footwear engineered for athletes and crafted for everyone.",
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
      <FeaturedEditorial />
      <CategoryBento />
      <Manifesto />
    </>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYPos } = useScrollY(ref);

  return (
    <section
      ref={ref}
      className="relative -mt-16 flex min-h-[100vh] w-full items-end overflow-hidden bg-background pb-20 pt-32 grain"
    >
      {/* Radial glow behind product */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="radial-glow h-[80vh] w-[80vh] rounded-full opacity-70" />
      </div>

      {/* Product image, parallax */}
      <motion.img
        style={{ y: scrollYPos }}
        src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=1600&q=90"
        alt="Featured performance sneaker"
        className="pointer-events-none absolute right-[-4%] top-[18%] hidden h-[70vh] w-auto rotate-[-8deg] object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)] md:block"
      />

      {/* Corner labels */}
      <div className="absolute left-5 top-24 z-10 sm:left-8">
        <p className="mono-label">◆ FW26 / DROP 01</p>
      </div>
      <div className="absolute right-5 top-24 z-10 hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground sm:block sm:right-8">
        <span className="text-accent">●</span> LIVE · 01 / 03
      </div>

      {/* Main headline */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-4xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mono-label"
          >
            / Unwavering precision
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-chrome mt-6 text-[clamp(3.5rem,12vw,11rem)] leading-[0.85]"
          >
            Precision
            <br />
            Forged In
            <br />
            Motion.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground"
          >
            Engineered from the ground up. Every stitch, every curve, every gram
            considered. Move with intent.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/products"
              search={{ sort: "newest" }}
              className="group inline-flex items-center gap-3 rounded-full bg-foreground px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.24em] text-background transition-all hover:bg-accent hover:text-accent-foreground"
            >
              Explore the drop
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              to="/our-story"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="h-px w-8 bg-current transition-all group-hover:w-12" />
              Our story
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Terminal status line — Voxelo cue */}
      <div className="absolute bottom-6 left-5 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:left-8">
        <span>Building the next generation of motion</span>
        <span className="inline-block h-3 w-[6px] animate-blink bg-accent" />
      </div>
    </section>
  );
}

function useScrollY(ref: React.RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scrollYPos = useTransform(scrollYProgress, [0, 1], [0, 160]);
  return { scrollYPos };
}

function Marquee() {
  const words = ["RUN", "TRAIN", "BALL", "STYLE", "WIN", "REPEAT", "PRECISION", "MOTION"];
  const items = [...words, ...words, ...words];
  return (
    <div className="overflow-hidden border-y border-border bg-background/50 py-6 backdrop-blur">
      <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
        {items.map((w, i) => (
          <span
            key={i}
            className="font-display text-3xl text-foreground/70"
          >
            {w}
            <span className="ml-6 text-accent">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function FeaturedEditorial() {
  const { data: products } = useSuspenseQuery(featuredProductsQueryOptions());
  const featured = products.slice(0, 4);

  return (
    <section className="relative mx-auto max-w-[1400px] px-5 py-32 sm:px-8">
      <Reveal>
        <div className="flex items-end justify-between">
          <div>
            <p className="mono-label">/ 001 — Featured</p>
            <h2 className="font-display mt-4 text-[clamp(2.5rem,7vw,6rem)] leading-none">
              The Line-Up
            </h2>
          </div>
          <Link
            to="/products"
            search={{ sort: "newest" }}
            className="group hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-16 space-y-24">
        {featured.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.05}>
            <Link
              to="/products/$slug"
              params={{ slug: p.slug }}
              className={`group grid items-center gap-10 md:grid-cols-2 md:gap-16 ${
                i % 2 === 1 ? "md:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-card">
                <div className="absolute inset-0 radial-glow opacity-40" />
                {p.primary_image ? (
                  <img
                    src={p.primary_image}
                    alt={p.name}
                    loading="lazy"
                    className="relative h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    No image
                  </div>
                )}
                <div className="absolute left-4 top-4 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/70">
                  / 0{i + 1}
                </div>
              </div>
              <div>
                <p className="mono-label">
                  {p.category?.name ?? p.gender} · {p.brand}
                </p>
                <h3 className="font-display mt-4 text-[clamp(2rem,5vw,4rem)] leading-[0.95]">
                  {p.name}
                </h3>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Tuned for responsive impact. A minimal silhouette engineered
                  with obsessive attention to weight, grip, and rebound.
                </p>
                <div className="mt-8 flex items-center gap-6">
                  <span className="font-mono text-lg text-foreground">
                    {formatPrice(p.base_price)}
                  </span>
                  <span className="group/cta inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
                    View piece
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CategoryBento() {
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions());
  const images: Record<string, string> = {
    running: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80",
    basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&q=80",
    lifestyle: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80",
    training: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80",
  };
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8">
      <Reveal>
        <div>
          <p className="mono-label">/ 002 — By discipline</p>
          <h2 className="font-display mt-4 text-[clamp(2.5rem,7vw,6rem)] leading-none">
            Shop By Sport
          </h2>
        </div>
      </Reveal>
      <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat, i) => (
          <Reveal key={cat.id} delay={i * 0.06}>
            <Link
              to="/products"
              search={{ category: cat.slug }}
              className="group relative block aspect-[3/4] overflow-hidden rounded-lg bg-card"
            >
              <img
                src={cat.image_url ?? images[cat.slug] ?? images.lifestyle}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <p className="mono-label text-foreground/60">/ 0{i + 1}</p>
                  <h3 className="font-display mt-2 text-3xl">{cat.name}</h3>
                </div>
                <ArrowUpRight className="h-5 w-5 -translate-x-1 translate-y-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-32 sm:px-8">
      <Reveal>
        <div className="grid gap-16 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="mono-label">/ 003 — Manifesto</p>
          </div>
          <div>
            <h2 className="font-display text-chrome text-[clamp(2rem,5.5vw,4.5rem)] leading-[1.05]">
              We don't chase trends. We chase the tenth of a second between good
              and great — and we engineer for it.
            </h2>
            <div className="mt-10 flex items-center gap-4">
              <div className="h-px w-16 bg-accent" />
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                Swoosh Labs · Design Team
              </p>
            </div>
            <Link
              to="/our-story"
              className="group mt-10 inline-flex items-center gap-3 rounded-full border border-border px-6 py-3 font-mono text-[11px] uppercase tracking-[0.24em] text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              Read the story
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
