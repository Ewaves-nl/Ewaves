import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Schema = z.object({
  visitor_id: z.string().min(8).max(64),
  session_id: z.string().min(8).max(64),
  event_type: z.enum(["product_view", "add_to_cart", "checkout_start", "checkout_complete", "checkout_redirect_payment", "purchase", "checkout_error", "checkout_fallback", "callback_request", "lead", "scroll", "click"]),
  path: z.string().max(500).optional().nullable(),
  product_slug: z.string().max(200).optional().nullable(),
  value: z.number().finite().min(-1e9).max(1e9).optional().nullable(),
  // Small free-form details only; a huge object would fill the database.
  meta: z
    .record(z.string().max(60), z.any())
    .refine((m) => Object.keys(m).length <= 20 && JSON.stringify(m).length <= 2000)
    .optional()
    .nullable(),
});

const BOT_RE = /bot|crawl|spider|slurp|lighthouse|headless|curl|wget|python-requests|axios|node-fetch|java\/|go-http-client|okhttp/i;

export const Route = createFileRoute("/api/public/track-event")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const data = Schema.parse(body);
          const ua = request.headers.get("user-agent") ?? "";
          const country =
            request.headers.get("x-vercel-ip-country") ||
            null;
          const quality = !ua ? "suspicious" : BOT_RE.test(ua) ? "bot" : "human";

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { overLimit, clientIp, LIMITS } = await import("@/lib/rate-limit.server");
          // Flooding the statistics from one IP is silently ignored.
          if (await overLimit(supabaseAdmin, "track-event", clientIp(request.headers), LIMITS.trackEvent.max, LIMITS.trackEvent.window)) {
            return new Response("ok", { headers: { "cache-control": "no-store" } });
          }
          await supabaseAdmin.from("analytics_events").insert({
            visitor_id: data.visitor_id,
            session_id: data.session_id,
            event_type: data.event_type,
            path: data.path ?? null,
            product_slug: data.product_slug ?? null,
            value: data.value ?? null,
            meta: data.meta ?? null,
            quality,
            country: country && country !== "XX" ? country : null,
          });
          return new Response("ok", { headers: { "cache-control": "no-store" } });
        } catch {
          return new Response("ok");
        }
      },
      OPTIONS: async () => new Response(null, { status: 204 }),
    },
  },
});
