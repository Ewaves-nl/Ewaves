import { createFileRoute } from "@tanstack/react-router";

// Mollie sends: POST application/x-www-form-urlencoded with body `id=tr_xxxx`. The
// call is not signed, so the body is only used as a hint: the payment is always
// read back from Mollie with our own key before anything changes.
export const Route = createFileRoute("/api/public/mollie-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["MOLLIE_API_KEY"];
        if (!apiKey) {
          console.error("[mollie-webhook] MOLLIE_API_KEY not configured");
          return new Response("misconfigured", { status: 500 });
        }
        let paymentId: string | null = null;
        try {
          paymentId = new URLSearchParams(await request.text()).get("id");
        } catch (e) {
          console.error("[mollie-webhook] body parse failed", e);
        }
        // Nothing to retry for a call without a usable id.
        if (!paymentId || !/^tr_[A-Za-z0-9]{1,40}$/.test(paymentId)) return new Response("ignored");

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { syncMolliePayment } = await import("@/lib/payment-sync.server");
          const result = await syncMolliePayment(supabaseAdmin, apiKey, paymentId);
          // Only a temporary problem asks Mollie to try again; an unknown payment or order will not appear later.
          if (result.kind === "temporary_error") return new Response("try again", { status: 503 });
          return new Response("ok");
        } catch (e) {
          console.error("[mollie-webhook] unexpected", e);
          return new Response("error", { status: 500 });
        }
      },
    },
  },
});
