import { createFileRoute } from "@tanstack/react-router";

// Mollie sends: POST application/x-www-form-urlencoded with body `id=tr_xxxx`.
// We then GET the payment from Mollie and update the matching order.
export const Route = createFileRoute("/api/public/mollie-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.MOLLIE_API_KEY;
        if (!apiKey) {
          console.error("[mollie-webhook] MOLLIE_API_KEY not configured");
          return new Response("misconfigured", { status: 500 });
        }
        let paymentId: string | null = null;
        try {
          const raw = await request.text();
          const params = new URLSearchParams(raw);
          paymentId = params.get("id");
        } catch (e) {
          console.error("[mollie-webhook] body parse failed", e);
          return new Response("bad request", { status: 400 });
        }
        if (!paymentId || !/^tr_[A-Za-z0-9]+$/.test(paymentId)) {
          return new Response("bad id", { status: 400 });
        }

        try {
          const res = await fetch(
            `https://api.mollie.com/v2/payments/${encodeURIComponent(paymentId)}`,
            { headers: { Authorization: `Bearer ${apiKey}` } },
          );
          if (!res.ok) {
            const err = await res.text();
            console.error(`[mollie-webhook] fetch payment failed [${res.status}]: ${err}`);
            // Return 200 so Mollie stops retrying only on 4xx we caused; retry on 5xx.
            return new Response("upstream error", { status: 502 });
          }
          const payment = (await res.json()) as {
            id: string;
            status: string;
            method?: string | null;
            metadata?: { order_number?: string; order_id?: string } | null;
          };

          const mapped: string =
            payment.status === "paid"
              ? "paid"
              : payment.status === "canceled" || payment.status === "failed" || payment.status === "expired"
                ? "cancelled"
                : "pending";

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const update: Record<string, unknown> = {
            payment_status: payment.status,
            status: mapped,
          };
          // Store the actual method the customer chose (ideal, klarna, creditcard, ...)
          if (payment.method) update.payment_method = payment.method;
          const { error } = await supabaseAdmin
            .from("orders")
            .update(update as never)
            .eq("mollie_payment_id", payment.id);
          if (error) {
            console.error("[mollie-webhook] order update failed", error);
            return new Response("db error", { status: 500 });
          }
          return new Response("ok");
        } catch (e) {
          console.error("[mollie-webhook] unexpected", e);
          return new Response("error", { status: 500 });
        }
      },
    },
  },
});
