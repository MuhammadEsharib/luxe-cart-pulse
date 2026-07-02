import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Stripe webhook. Verifies the signature, then on checkout.session.completed
 * marks the matching order as paid, decrements stock, and clears the cart.
 */
export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        const body = await request.text();
        const sigHeader = request.headers.get("stripe-signature") ?? "";

        if (secret) {
          const parts = Object.fromEntries(
            sigHeader.split(",").map((p) => p.split("=") as [string, string]),
          );
          const timestamp = parts["t"];
          const v1 = parts["v1"];
          if (!timestamp || !v1) {
            return new Response("Invalid signature", { status: 401 });
          }
          const expected = createHmac("sha256", secret)
            .update(`${timestamp}.${body}`)
            .digest("hex");
          const a = Buffer.from(expected);
          const b = Buffer.from(v1);
          if (a.length !== b.length || !timingSafeEqual(a, b)) {
            return new Response("Invalid signature", { status: 401 });
          }
        }

        let event: { type?: string; data?: { object?: Record<string, unknown> } };
        try {
          event = JSON.parse(body);
        } catch {
          return new Response("Bad payload", { status: 400 });
        }

        if (event.type === "checkout.session.completed") {
          const session = event.data?.object ?? {};
          const orderId =
            (session.metadata as Record<string, string> | undefined)?.order_id ??
            (session.client_reference_id as string | undefined);
          const sessionId = session.id as string | undefined;

          if (orderId) {
            const { supabaseAdmin } = await import(
              "@/integrations/supabase/client.server"
            );

            const { data: order } = await supabaseAdmin
              .from("orders")
              .select("id, status, user_id")
              .eq("id", orderId)
              .maybeSingle();

            // Only process if still pending (idempotent)
            if (order && order.status === "pending") {
              await supabaseAdmin
                .from("orders")
                .update({ status: "paid", stripe_session_id: sessionId ?? null })
                .eq("id", orderId);

              const { data: items } = await supabaseAdmin
                .from("order_items")
                .select("variant_id, quantity, product_name, variant_label, unit_price")
                .eq("order_id", orderId);

              for (const it of items ?? []) {
                if (!it.variant_id) continue;
                const { data: variant } = await supabaseAdmin
                  .from("product_variants")
                  .select("stock")
                  .eq("id", it.variant_id)
                  .maybeSingle();
                if (variant) {
                  await supabaseAdmin
                    .from("product_variants")
                    .update({ stock: Math.max(0, variant.stock - it.quantity) })
                    .eq("id", it.variant_id);
                }
              }

              // Clear the user's persistent cart if present
              const { data: cart } = await supabaseAdmin
                .from("carts")
                .select("id")
                .eq("user_id", order.user_id)
                .maybeSingle();
              if (cart) {
                await supabaseAdmin.from("cart_items").delete().eq("cart_id", cart.id);
              }

              // Send order confirmation + payment receipt emails via Resend
              try {
                const { data: full } = await supabaseAdmin
                  .from("orders")
                  .select("total, currency")
                  .eq("id", orderId)
                  .maybeSingle();
                const { data: userRes } = await supabaseAdmin.auth.admin.getUserById(
                  order.user_id,
                );
                const email = userRes?.user?.email;
                if (email && full) {
                  const { sendOrderEmails } = await import(
                    "@/features/checkout/api/order-emails.server"
                  );
                  await sendOrderEmails({
                    to: email,
                    orderId,
                    total: Number(full.total),
                    currency: full.currency ?? "usd",
                    items: (items ?? []).map((i) => ({
                      product_name: i.product_name,
                      variant_label: i.variant_label,
                      unit_price: Number(i.unit_price),
                      quantity: i.quantity,
                    })),
                  });
                }
              } catch (emailErr) {
                console.error("Order email dispatch failed:", emailErr);
              }
            }

          }
        }

        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
