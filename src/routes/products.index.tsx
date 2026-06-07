import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  categoriesQueryOptions,
  productsQueryOptions,
} from "@/features/products/api/queries";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/features/products/components/product-card";
import { Button } from "@/components/ui/button";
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
    page: search.page ? Math.max(1, Number(search.page)) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop All — Swoosh" },
      {
        name: "description",
        content:
          "Browse the full Swoosh collection. Filter by sport, gender, and price to find your perfect pair.",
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
    context.queryClient.ensureQueryData(
      productsQueryOptions({
        categorySlug: deps.category,
        gender: deps.gender,
        sort: deps.sort,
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
  const { data: result } = useSuspenseQuery(
    productsQueryOptions({
      categorySlug: search.category,
      gender: search.gender,
      sort: search.sort,
      page: search.page ?? 1,
      pageSize: PAGE_SIZE,
    }),
  );

  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const currentPage = search.page ?? 1;

  const update = (patch: Partial<ProductSearch>) =>
    navigate({ search: (prev: ProductSearch) => ({ ...prev, ...patch, page: 1 }) });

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
        <aside className="lg:w-56 lg:shrink-0">
          <div className="space-y-6">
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
            <motion.div
              layout
              className="grid grid-cols-2 gap-6 md:grid-cols-3"
            >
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
