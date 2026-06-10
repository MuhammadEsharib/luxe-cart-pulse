import { queryOptions } from "@tanstack/react-query";
import {
  getFeaturedProducts,
  getProductBySlug,
  getProductFacets,
  listCategories,
  listProducts,
} from "./catalog.functions";
import type { ProductFilters } from "@/types/catalog";

export const productFacetsQueryOptions = () =>
  queryOptions({
    queryKey: ["product-facets"],
    queryFn: () => getProductFacets(),
    staleTime: 1000 * 60 * 5,
  });


export const categoriesQueryOptions = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () => listCategories(),
    staleTime: 1000 * 60 * 5,
  });

export const featuredProductsQueryOptions = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    queryFn: () => getFeaturedProducts(),
    staleTime: 1000 * 60 * 2,
  });

export const productsQueryOptions = (filters: ProductFilters) =>
  queryOptions({
    queryKey: ["products", "list", filters],
    queryFn: () => listProducts({ data: filters }),
    staleTime: 1000 * 30,
  });

export const productDetailQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["products", "detail", slug],
    queryFn: () => getProductBySlug({ data: { slug } }),
    staleTime: 1000 * 60,
  });
