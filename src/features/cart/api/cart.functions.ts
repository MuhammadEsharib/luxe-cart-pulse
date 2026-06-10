import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { CartLine } from "@/store/cart";

const saveSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .max(50),
});

async function ensureCartId(
  supabaseAdmin: typeof import("@/integrations/supabase/client.server")["supabaseAdmin"],
  userId: string,
): Promise<string> {
  const { data: existing } = await supabaseAdmin
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) return existing.id;
  const { data: created, error } = await supabaseAdmin
    .from("carts")
    .insert({ user_id: userId })
    .select("id")
    .single();
  if (error || !created) throw new Error(error?.message ?? "Could not create cart.");
  return created.id;
}

/** Loads the signed-in user's persisted cart with full product details. */
export const getCart = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CartLine[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cart } = await supabaseAdmin
      .from("carts")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!cart) return [];

    const { data: rows, error } = await supabaseAdmin
      .from("cart_items")
      .select(
        "quantity, variant_id, product_variants(id, size, color, stock, price_override, products(id, name, slug, base_price, product_images(url, is_primary, position)))",
      )
      .eq("cart_id", cart.id);
    if (error) throw new Error(error.message);

    const lines: CartLine[] = [];
    for (const r of rows ?? []) {
      const v = r.product_variants;
      const p = v?.products;
      if (!v || !p) continue;
      const imgs = p.product_images ?? [];
      const sorted = [...imgs].sort(
        (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
      );
      lines.push({
        variantId: v.id,
        productId: p.id,
        productSlug: p.slug,
        productName: p.name,
        size: v.size,
        color: v.color,
        unitPrice: Number(v.price_override ?? p.base_price),
        image: sorted[0]?.url ?? null,
        quantity: Math.min(r.quantity, v.stock),
        maxStock: v.stock,
      });
    }
    return lines;
  });

/** Replaces the signed-in user's persisted cart with the provided items. */
export const saveCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const cartId = await ensureCartId(supabaseAdmin, context.userId);

    await supabaseAdmin.from("cart_items").delete().eq("cart_id", cartId);
    if (data.items.length > 0) {
      const { error } = await supabaseAdmin.from("cart_items").insert(
        data.items.map((i) => ({
          cart_id: cartId,
          variant_id: i.variantId,
          quantity: i.quantity,
        })),
      );
      if (error) throw new Error(error.message);
    }
    await supabaseAdmin
      .from("carts")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", cartId);
    return { ok: true };
  });
