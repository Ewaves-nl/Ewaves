import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Schema = z.object({ order_id: z.string().uuid() });
type Result = { ok: boolean; message: string };

async function isAdmin(context: { supabase: { rpc: (fn: string, args: unknown) => PromiseLike<{ data: unknown }> }; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  return data === true;
}

/** Collects the full authorized amount of a Klarna / in3 / Riverty order. Admins only. */
export const captureOrderPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data, context }): Promise<Result> => {
    if (!(await isAdmin(context as never))) return { ok: false, message: "Alleen admins kunnen betalingen innen." };
    const apiKey = process.env["MOLLIE_API_KEY"];
    if (!apiKey) return { ok: false, message: "Mollie is niet ingesteld." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { capturePayment } = await import("./mollie.server");
    const { syncMolliePayment } = await import("./payment-sync.server");

    const { data: row } = await supabaseAdmin.from("orders").select("id, order_number, status, mollie_payment_id").eq("id", data.order_id).maybeSingle();
    const order = row as { id: string; order_number: string; status: string; mollie_payment_id: string | null } | null;
    if (!order?.mollie_payment_id) return { ok: false, message: "Bij deze bestelling hoort geen Mollie-betaling." };

    // Check the real state first, so an already collected or expired authorization is not captured again.
    const before = await syncMolliePayment(supabaseAdmin, apiKey, order.mollie_payment_id);
    if (before.kind === "temporary_error") return { ok: false, message: "Mollie is even niet bereikbaar. Probeer het zo opnieuw." };
    const { data: fresh } = await supabaseAdmin.from("orders").select("status, payment_status").eq("id", order.id).maybeSingle();
    const now = fresh as { status: string; payment_status: string | null } | null;
    if (now?.payment_status === "paid") return { ok: true, message: "Deze betaling was al geïnd." };
    if (now?.status !== "authorized") return { ok: false, message: "Deze betaling is niet (meer) geautoriseerd en kan niet geïnd worden." };

    const res = await capturePayment(apiKey, order.mollie_payment_id);
    if (!res.ok) {
      return { ok: false, message: res.status === 422 ? "Mollie weigert deze inning. Controleer de betaling in het Mollie-dashboard." : "Innen is niet gelukt. Probeer het opnieuw of controleer de betaling in het Mollie-dashboard." };
    }
    await syncMolliePayment(supabaseAdmin, apiKey, order.mollie_payment_id);
    return { ok: true, message: "Inning gestart. De bestelling wordt op 'betaald' gezet zodra Mollie de betaling bevestigt." };
  });

/** Reads the current state of the order's payment from Mollie. Admins only. */
export const refreshOrderPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data, context }): Promise<Result> => {
    if (!(await isAdmin(context as never))) return { ok: false, message: "Alleen admins kunnen dit doen." };
    const apiKey = process.env["MOLLIE_API_KEY"];
    if (!apiKey) return { ok: false, message: "Mollie is niet ingesteld." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { syncMolliePayment } = await import("./payment-sync.server");
    const { data: row } = await supabaseAdmin.from("orders").select("mollie_payment_id").eq("id", data.order_id).maybeSingle();
    const id = (row as { mollie_payment_id: string | null } | null)?.mollie_payment_id;
    if (!id) return { ok: false, message: "Bij deze bestelling hoort geen Mollie-betaling." };
    const r = await syncMolliePayment(supabaseAdmin, apiKey, id);
    if (r.kind === "temporary_error") return { ok: false, message: "Mollie is even niet bereikbaar. Probeer het zo opnieuw." };
    if (r.kind === "mollie_not_found") return { ok: false, message: "Mollie kent deze betaling niet (meer)." };
    return { ok: true, message: r.kind === "updated" ? "Betaalstatus bijgewerkt." : "Betaalstatus was al actueel." };
  });

/** Sends the customer a Google review request, once per order. Admins only. */
export const requestOrderReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data, context }): Promise<Result> => {
    if (!(await isAdmin(context as never))) return { ok: false, message: "Alleen admins kunnen dit doen." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendReviewRequest } = await import("./order-mail.server");
    return sendReviewRequest(supabaseAdmin, data.order_id);
  });
