export type Gender = "men" | "women" | "unisex" | "kids";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string | null;
  position: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  price_override: number | null;
}

export interface ProductReviewSummary {
  count: number;
  average: number;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  brand: string;
  gender: Gender;
  featured: boolean;
  category: { name: string; slug: string } | null;
  primary_image: string | null;
}

export interface ProductDetail extends ProductListItem {
  description: string | null;
  category_id: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews: ProductReviewSummary;
}

export interface ProductFilters {
  categorySlug?: string;
  gender?: Gender;
  sort?: "newest" | "price-asc" | "price-desc" | "name";
  search?: string;
  sizes?: string[];
  colors?: string[];
  priceMin?: number;
  priceMax?: number;
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
}
