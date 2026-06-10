import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  Category,
  ProductDetail,
  ProductListItem,
  ProductListResult,
} from "@/types/catalog";

const filtersSchema = z.object({
  categorySlug: z.string().max(100).optional(),
  gender: z.enum(["men", "women", "unisex", "kids"]).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc", "name"]).optional(),
  search: z.string().max(100).optional(),
  sizes: z.array(z.string().max(20)).max(40).optional(),
  colors: z.array(z.string().max(40)).max(40).optional(),
  priceMin: z.number().min(0).max(100000).optional(),
  priceMax: z.number().min(0).max(100000).optional(),
  page: z.number().int().min(1).max(500).optional(),
  pageSize: z.number().int().min(1).max(48).optional(),
});


function primaryImage(images?: { url: string; is_primary: boolean; position: number }[]) {
  if (!images || images.length === 0) return null;
  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
  );
  return sorted[0]?.url ?? null;
}

export const listCategories = createServerFn({ method: "GET" }).handler(
  async (): Promise<Category[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("categories")
      .select("id, name, slug, description, image_url")
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
);

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => filtersSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<ProductListResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const page = data.page ?? 1;
    const pageSize = data.pageSize ?? 12;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let categoryId: string | undefined;
    if (data.categorySlug) {
      const { data: cat } = await supabaseAdmin
        .from("categories")
        .select("id")
        .eq("slug", data.categorySlug)
        .maybeSingle();
      categoryId = cat?.id;
      if (!categoryId) {
        return { items: [], total: 0, page, pageSize };
      }
    }

    // Narrow to products that have variants matching size/color filters
    let variantProductIds: string[] | undefined;
    if ((data.sizes && data.sizes.length) || (data.colors && data.colors.length)) {
      let vq = supabaseAdmin.from("product_variants").select("product_id");
      if (data.sizes && data.sizes.length) vq = vq.in("size", data.sizes);
      if (data.colors && data.colors.length) vq = vq.in("color", data.colors);
      const { data: vrows, error: vErr } = await vq;
      if (vErr) throw new Error(vErr.message);
      variantProductIds = Array.from(new Set((vrows ?? []).map((r) => r.product_id)));
      if (variantProductIds.length === 0) {
        return { items: [], total: 0, page, pageSize };
      }
    }

    let query = supabaseAdmin
      .from("products")
      .select(
        "id, name, slug, base_price, brand, gender, featured, categories(name, slug), product_images(url, is_primary, position)",
        { count: "exact" },
      )
      .eq("is_active", true);

    if (categoryId) query = query.eq("category_id", categoryId);
    if (data.gender) query = query.eq("gender", data.gender);
    if (data.search) query = query.ilike("name", `%${data.search}%`);
    if (typeof data.priceMin === "number") query = query.gte("base_price", data.priceMin);
    if (typeof data.priceMax === "number") query = query.lte("base_price", data.priceMax);
    if (variantProductIds) query = query.in("id", variantProductIds);


    switch (data.sort) {
      case "price-asc":
        query = query.order("base_price", { ascending: true });
        break;
      case "price-desc":
        query = query.order("base_price", { ascending: false });
        break;
      case "name":
        query = query.order("name", { ascending: true });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    const { data: rows, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const items: ProductListItem[] = (rows ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      base_price: Number(r.base_price),
      brand: r.brand,
      gender: r.gender,
      featured: r.featured,
      category: r.categories
        ? { name: r.categories.name, slug: r.categories.slug }
        : null,
      primary_image: primaryImage(r.product_images),
    }));

    return { items, total: count ?? items.length, page, pageSize };
  });

export interface ProductFacets {
  sizes: string[];
  colors: string[];
  priceMin: number;
  priceMax: number;
}

export const getProductFacets = createServerFn({ method: "GET" }).handler(
  async (): Promise<ProductFacets> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: variants }, { data: prices }] = await Promise.all([
      supabaseAdmin
        .from("product_variants")
        .select("size, color")
        .limit(5000),
      supabaseAdmin.from("products").select("base_price").eq("is_active", true),
    ]);

    const sizeSet = new Set<string>();
    const colorSet = new Set<string>();
    for (const v of variants ?? []) {
      if (v.size) sizeSet.add(v.size);
      if (v.color) colorSet.add(v.color);
    }
    const priceValues = (prices ?? []).map((p) => Number(p.base_price));

    const sizes = Array.from(sizeSet).sort((a, b) => {
      const na = parseFloat(a);
      const nb = parseFloat(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
    const colors = Array.from(colorSet).sort((a, b) => a.localeCompare(b));

    return {
      sizes,
      colors,
      priceMin: priceValues.length ? Math.floor(Math.min(...priceValues)) : 0,
      priceMax: priceValues.length ? Math.ceil(Math.max(...priceValues)) : 1000,
    };
  },
);

export const getFeaturedProducts = createServerFn({ method: "GET" }).handler(
  async (): Promise<ProductListItem[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("products")
      .select(
        "id, name, slug, base_price, brand, gender, featured, categories(name, slug), product_images(url, is_primary, position)",
      )
      .eq("is_active", true)
      .eq("featured", true)
      .limit(8);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      base_price: Number(r.base_price),
      brand: r.brand,
      gender: r.gender,
      featured: r.featured,
      category: r.categories ? { name: r.categories.name, slug: r.categories.slug } : null,
      primary_image: primaryImage(r.product_images),
    }));
  },
);

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ slug: z.string().min(1).max(160) }).parse(input),
  )
  .handler(async ({ data }): Promise<ProductDetail | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("products")
      .select(
        "id, name, slug, description, base_price, brand, gender, featured, category_id, categories(name, slug), product_images(id, url, alt, position, is_primary), product_variants(id, product_id, size, color, sku, stock, price_override)",
      )
      .eq("slug", data.slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return null;

    const { data: reviewRows } = await supabaseAdmin
      .from("reviews")
      .select("rating")
      .eq("product_id", row.id);
    const count = reviewRows?.length ?? 0;
    const average =
      count > 0
        ? (reviewRows ?? []).reduce((s, r) => s + r.rating, 0) / count
        : 0;

    const images = [...(row.product_images ?? [])].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
    );

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      base_price: Number(row.base_price),
      brand: row.brand,
      gender: row.gender,
      featured: row.featured,
      category_id: row.category_id,
      category: row.categories
        ? { name: row.categories.name, slug: row.categories.slug }
        : null,
      primary_image: primaryImage(row.product_images),
      images: images.map((i) => ({
        id: i.id,
        url: i.url,
        alt: i.alt,
        position: i.position,
        is_primary: i.is_primary,
      })),
      variants: (row.product_variants ?? []).map((v) => ({
        id: v.id,
        product_id: v.product_id,
        size: v.size,
        color: v.color,
        sku: v.sku,
        stock: v.stock,
        price_override: v.price_override === null ? null : Number(v.price_override),
      })),
      reviews: { count, average: Math.round(average * 10) / 10 },
    };
  });
