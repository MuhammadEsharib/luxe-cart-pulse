import { createFileRoute } from "@tanstack/react-router";

const FALLBACK = "/og-default.jpg";

/**
 * Consistent, cacheable OpenGraph/Twitter image endpoint for product pages.
 * Resolves to /api/og/product/{slug}.jpg and always returns a valid image:
 * it redirects to the product's primary image when available, otherwise to a
 * branded fallback. This guarantees share previews never point at a missing
 * asset.
 */
export const Route = createFileRoute("/api/og/product/$slug.jpg")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const origin = url.origin;
        const slug = decodeURIComponent(
          url.pathname.replace(/^\/api\/og\/product\//, "").replace(/\.jpg$/, ""),
        );
        const cacheHeaders = {
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
        };

        const redirectTo = (target: string) =>
          new Response(null, {
            status: 302,
            headers: { Location: target, ...cacheHeaders },
          });

        try {
          const { supabaseAdmin } = await import(
            "@/integrations/supabase/client.server"
          );
          const { data } = await supabaseAdmin
            .from("products")
            .select("id, product_images(url, is_primary, position)")
            .eq("slug", params.slug)
            .eq("is_active", true)
            .maybeSingle();

          const images = data?.product_images ?? [];
          if (images.length > 0) {
            const sorted = [...images].sort(
              (a, b) =>
                Number(b.is_primary) - Number(a.is_primary) ||
                a.position - b.position,
            );
            const url = sorted[0]?.url;
            if (url) return redirectTo(url);
          }
        } catch {
          // fall through to branded fallback
        }

        return redirectTo(`${origin}${FALLBACK}`);
      },
    },
  },
});
