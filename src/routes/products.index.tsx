import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import {
  categoriesQueryOptions,
  productFacetsQueryOptions,
  productsQueryOptions,
} from "@/features/products/api/queries";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/features/products/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Gender, ProductFilters } from "@/types/catalog";

interface ProductSearch {
  category?: string;
  gender?: Gender;
  sort?: ProductFilters["sort"];
  q?: string;
  sizes?: string[];
  colors?: string[];
  priceMin?: number;
  priceMax?: number;
  page?: number;
}

const PAGE_SIZE = 12;
const genders: { label: string; value?: Gender }[] = [
  { label: "All", value: undefined },
  { label: "Men", value: "men" },
  { label: "Women", value: "women" },
  { label: "Unisex", value: "unisex" },
  { label: "Kids", value: "kids" },
];

function asStringArray(v: unknown): string[] | undefined {
  if (Array.isArray(v)) {
    const arr = v.filter((x): x is string => typeof x === "string");
    return arr.length ? arr : undefined;
  }
  if (typeof v === "string" && v) return [v];
  return undefined;
}

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    category: typeof search.category === "string" ? search.category : undefined,
    gender: (["men", "women", "unisex", "kids"] as const).includes(
      search.gender as Gender,
    )
      ? (search.gender as Gender)
      : undefined,
    sort: (["newest", "price-asc", "price-desc", "name"] as const).includes(
      search.sort as ProductFilters["sort"] as never,
    )
      ? (search.sort as ProductFilters["sort"])
      : undefined,
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    sizes: asStringArray(search.sizes),
    colors: asStringArray(search.colors),
    priceMin:
      search.priceMin !== undefined && !Number.isNaN(Number(search.priceMin))
        ? Number(search.priceMin)
        : undefined,
    priceMax:
      search.priceMax !== undefined && !Number.isNaN(Number(search.priceMax))
        ? Number(search.priceMax)
        : undefined,
    page: search.page ? Math.max(1, Number(search.page)) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop All — Swoosh" },
      {
        name: "description",
        content:
          "Browse the full Swoosh collection. Search and filter by size, color, and price to find your perfect pair.",
      },
      { property: "og:title", content: "Shop All — Swoosh" },
      {
        property: "og:description",
        content: "Browse the full Swoosh footwear collection.",
      },
    ],
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    context.queryClient.ensureQueryData(categoriesQueryOptions());
    context.queryClient.ensureQueryData(productFacetsQueryOptions());
    context.queryClient.ensureQueryData(
      productsQueryOptions({
        categorySlug: deps.category,
        gender: deps.gender,
        sort: deps.sort,
        search: deps.q,
        sizes: deps.sizes,
        colors: deps.colors,
        priceMin: deps.priceMin,
        priceMax: deps.priceMax,
        page: deps.page ?? 1,
        pageSize: PAGE_SIZE,
      }),
    );
  },
  component: ProductsPage,
  errorComponent: () => (
    <div className="mx-auto max-w-7xl px-6 py-24 text-center text-muted-foreground">
      Failed to load products.
    </div>
  ),
  pendingComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  ),
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: categories } = useSuspenseQuery(categoriesQueryOptions());
  const { data: facets } = useSuspenseQuery(productFacetsQueryOptions());
  const { data: result } = useSuspenseQuery(
    productsQueryOptions({
      categorySlug: search.category,
      gender: search.gender,
      sort: search.sort,
      search: search.q,
      sizes: search.sizes,
      colors: search.colors,
      priceMin: search.priceMin,
      priceMax: search.priceMax,
      page: search.page ?? 1,
      pageSize: PAGE_SIZE,
    }),
  );

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const currentPage = search.page ?? 1;

  const update = (patch: Partial<ProductSearch>) =>
    navigate({ search: (prev: ProductSearch) => ({ ...prev, ...patch, page: 1 }) });

  // Debounced search input
  const [searchInput, setSearchInput] = useState(search.q ?? "");
  useEffect(() => {
    setSearchInput(search.q ?? "");
  }, [search.q]);
  useEffect(() => {
    const t = setTimeout(() => {
      const next = searchInput.trim() || undefined;
      if (next !== (search.q ?? undefined)) update({ q: next });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Price slider local state
  const lowBound = facets.priceMin;
  const highBound = facets.priceMax;
  const [range, setRange] = useState<[number, number]>([
    search.priceMin ?? lowBound,
    search.priceMax ?? highBound,
  ]);
  useEffect(() => {
    setRange([search.priceMin ?? lowBound, search.priceMax ?? highBound]);
  }, [search.priceMin, search.priceMax, lowBound, highBound]);

  const toggleArr = (key: "sizes" | "colors", value: string) => {
    const current: string[] = search[key] ?? [];
    const next = current.includes(value)
      ? current.filter((v: string) => v !== value)
      : [...current, value];
    update({ [key]: next.length ? next : undefined } as Partial<ProductSearch>);
  };

  const hasActiveFilters =
    !!search.q ||
    !!search.category ||
    !!search.gender ||
    !!(search.sizes && search.sizes.length) ||
    !!(search.colors && search.colors.length) ||
    search.priceMin !== undefined ||
    search.priceMax !== undefined;

  const clearAll = () =>
    navigate({ search: () => ({}) });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <h1 className="font-display text-5xl">
          {search.category
            ? categories.find((c) => c.slug === search.category)?.name ?? "Shop"
            : "All Products"}
        </h1>
        <p className="mt-2 text-muted-foreground">{result.total} products</p>
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="space-y-7">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products"
                className="pl-9"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Clear all filters
              </button>
            )}

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">
                Category
              </h3>
              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
                <FilterChip
                  active={!search.category}
                  onClick={() => update({ category: undefined })}
                >
                  All
                </FilterChip>
                {categories.map((c) => (
                  <FilterChip
                    key={c.id}
                    active={search.category === c.slug}
                    onClick={() => update({ category: c.slug })}
                  >
                    {c.name}
                  </FilterChip>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">
                Gender
              </h3>
              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
                {genders.map((g) => (
                  <FilterChip
                    key={g.label}
                    active={search.gender === g.value}
                    onClick={() => update({ gender: g.value })}
                  >
                    {g.label}
                  </FilterChip>
                ))}
              </div>
            </div>

            {facets.sizes.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">
                  Size
                </h3>
                <div className="flex flex-wrap gap-2">
                  {facets.sizes.map((s) => (
                    <FilterChip
                      key={s}
                      active={(search.sizes ?? []).includes(s)}
                      onClick={() => toggleArr("sizes", s)}
                    >
                      {s}
                    </FilterChip>
                  ))}
                </div>
              </div>
            )}

            {facets.colors.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">
                  Color
                </h3>
                <div className="flex flex-wrap gap-2">
                  {facets.colors.map((c) => (
                    <FilterChip
                      key={c}
                      active={(search.colors ?? []).includes(c)}
                      onClick={() => toggleArr("colors", c)}
                    >
                      {c}
                    </FilterChip>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">
                Price
              </h3>
              <Slider
                min={lowBound}
                max={highBound}
                step={5}
                value={range}
                onValueChange={(v) => setRange([v[0], v[1]] as [number, number])}
                onValueCommit={(v) =>
                  update({
                    priceMin: v[0] > lowBound ? v[0] : undefined,
                    priceMax: v[1] < highBound ? v[1] : undefined,
                  })
                }
              />
              <div className="mt-2 flex justify-between text-sm text-muted-foreground">
                <span>${range[0]}</span>
                <span>${range[1]}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="mb-6 flex items-center justify-end">
            <Select
              value={search.sort ?? "newest"}
              onValueChange={(v) =>
                update({ sort: v as ProductFilters["sort"] })
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="name">Name: A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {result.items.length === 0 ? (
            <div className="py-24 text-center text-muted-foreground">
              No products match your filters.
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {result.items.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </motion.div>
          )}

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() =>
                  navigate({ search: (p: ProductSearch) => ({ ...p, page: currentPage - 1 }) })
                }
              >
                Previous
              </Button>
              <span className="px-4 text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  navigate({ search: (p: ProductSearch) => ({ ...p, page: currentPage + 1 }) })
                }
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border text-foreground hover:border-foreground",
      )}
    >
      {children}
    </button>
  );
}
