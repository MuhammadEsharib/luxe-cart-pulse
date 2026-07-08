import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const validateSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .max(50),
});

export interface CartValidationLine {
  variantId: string;
  requested: number;
  available: number;
  /** Clamped quantity the client should apply (0 means remove). */
  adjusted: number;
  productName: string;
}

export interface CartValidationResult {
  /** True when every line can be fulfilled exactly as requested. */
  ok: boolean;
  lines: CartValidationLine[];
  /** Variant ids that must be removed (out of stock or no longer available). */
  removed: string[];
}

/**
 * Atomic pre-flight inventory check run immediately before creating a Stripe
 * Checkout Session. Verifies live stock against the requested quantities and
 * returns a reconciled plan the client applies to its cart before redirecting.
 */
export const validateCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => validateSchema.parse(input))
  .handler(async ({ data }): Promise<CartValidationResult> => {
    if (data.items.length === 0) {
      return { ok: true, lines: [], removed: [] };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const variantIds = data.items.map((i) => i.variantId);
    const { data: variants, error } = await supabaseAdmin
      .from("product_variants")
      .select("id, stock, products(name)")
      .in("id", variantIds);
    if (error) throw new Error(error.message);

    const byId = new Map((variants ?? []).map((v) => [v.id, v]));
    const lines: CartValidationLine[] = [];
    const removed: string[] = [];
    let ok = true;

    for (const item of data.items) {
      const v = byId.get(item.variantId);
      const available = v ? v.stock : 0;
      const adjusted = Math.max(0, Math.min(item.quantity, available));
      if (adjusted !== item.quantity) ok = false;
      if (adjusted === 0) removed.push(item.variantId);
      lines.push({
        variantId: item.variantId,
        requested: item.quantity,
        available,
        adjusted,
        productName: v?.products?.name ?? "an item",
      });
    }

    return { ok, lines, removed };
  });

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(50),
  origin: z.string().url().max(300),
});

/**
 * Creates a pending order from the trusted server-side prices and returns a
 * Stripe Checkout Session URL. Prices and stock are recomputed on the server —
 * the client-provided prices are never trusted.
 */
export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => checkoutSchema.parse(input))
  .handler(async ({ data, context }) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) throw new Error("Stripe is not configured.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { userId } = context;

    const variantIds = data.items.map((i) => i.variantId);
    const { data: variants, error: vErr } = await supabaseAdmin
      .from("product_variants")
      .select(
        "id, size, color, stock, price_override, products(name, base_price, product_images(url, is_primary, position))",
      )
      .in("id", variantIds);
    if (vErr) throw new Error(vErr.message);
    if (!variants || variants.length !== variantIds.length) {
      throw new Error("Some items are no longer available.");
    }

    type Line = {
      variantId: string;
      productName: string;
      label: string;
      unitPrice: number;
      quantity: number;
      image: string | null;
    };

    const lines: Line[] = data.items.map((item) => {
      const v = variants.find((x) => x.id === item.variantId)!;
      if (v.stock < item.quantity) {
        throw new Error(`Not enough stock for ${v.products?.name ?? "an item"}.`);
      }
      const unitPrice = Number(v.price_override ?? v.products?.base_price ?? 0);
      const imgs = v.products?.product_images ?? [];
      const sorted = [...imgs].sort(
        (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
      );
      return {
        variantId: v.id,
        productName: v.products?.name ?? "Product",
        label: `${v.color} · ${v.size}`,
        unitPrice,
        quantity: item.quantity,
        image: sorted[0]?.url ?? null,
      };
    });

    const total = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

    // Create a pending order + items
    const { data: order, error: oErr } = await supabaseAdmin
      .from("orders")
      .insert({ user_id: userId, status: "pending", total, currency: "usd" })
      .select("id")
      .single();
    if (oErr || !order) throw new Error(oErr?.message ?? "Could not create order.");

    const { error: oiErr } = await supabaseAdmin.from("order_items").insert(
      lines.map((l) => ({
        order_id: order.id,
        variant_id: l.variantId,
        product_name: l.productName,
        variant_label: l.label,
        unit_price: l.unitPrice,
        quantity: l.quantity,
      })),
    );
    if (oiErr) throw new Error(oiErr.message);

    // Build Stripe Checkout Session
    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${data.origin}/checkout/success?order=${order.id}`);
    params.set("cancel_url", `${data.origin}/checkout`);
    params.set("client_reference_id", order.id);
    params.set("metadata[order_id]", order.id);
    params.set("metadata[user_id]", userId);
    lines.forEach((l, i) => {
      params.set(`line_items[${i}][quantity]`, String(l.quantity));
      params.set(`line_items[${i}][price_data][currency]`, "usd");
      params.set(
        `line_items[${i}][price_data][unit_amount]`,
        String(Math.round(l.unitPrice * 100)),
      );
      params.set(`line_items[${i}][price_data][product_data][name]`, l.productName);
      params.set(
        `line_items[${i}][price_data][product_data][description]`,
        l.label,
      );
      if (l.image) {
        params.set(`line_items[${i}][price_data][product_data][images][0]`, l.image);
      }
    });

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
    const session = (await res.json()) as { id?: string; url?: string; error?: { message: string } };
    if (!res.ok || !session.url) {
      throw new Error(session.error?.message ?? "Could not start checkout.");
    }

    await supabaseAdmin
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", order.id);

    return { url: session.url };
  });

const orderStatusSchema = z.object({ orderId: z.string().uuid() });

/** Returns the current status of one of the caller's own orders. */
export const getOrderStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => orderStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, status, total, currency, created_at")
      .eq("id", data.orderId)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return order;
  });

export interface MyOrder {
  id: string;
  status: string;
  total: number;
  currency: string;
  created_at: string;
  items: { product_name: string; variant_label: string | null; quantity: number; unit_price: number }[];
}

/** Lists the caller's own orders with their line items, newest first. */
export const listMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyOrder[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, status, total, currency, created_at, order_items(product_name, variant_label, quantity, unit_price)",
      )
      .eq("user_id", context.userId)
      .neq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []).map((o) => ({
      id: o.id,
      status: o.status,
      total: Number(o.total),
      currency: o.currency,
      created_at: o.created_at,
      items: (o.order_items ?? []).map((i) => ({
        product_name: i.product_name,
        variant_label: i.variant_label,
        quantity: i.quantity,
        unit_price: Number(i.unit_price),
      })),
    }));
  });

