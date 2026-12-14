import { getMolliePayment } from "./mollie.server";
import { decidePaymentUpdate, isOrderPaid, type OrderPayState } from "./payment-state";
import { sendOrderMails } from "./order-mail.server";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

const COLUMNS =
  "id, order_number, created_at, status, payment_status, payment_method, mollie_payment_id, total, paid_at, authorized_at, capture_before, payment_note, amount_refunded, amount_charged_back";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Confirmation mails are only sent for fresh payments, never for old orders that get a late notification (e.g. a refund).
const MAIL_WINDOW_MS = 7 * 86400000;

export type SyncResult =
  | { kind: "updated" | "unchanged"; orderId: string }
  | { kind: "no_order" }
  | { kind: "mollie_not_found" }
  | { kind: "temporary_error" };

/**
 * Reads the payment from Mollie (the request body is never trusted) and applies it
 * to its order. Safe to call any number of times for the same payment: the webhook,
 * the status page and the admin all go through here.
 */
export async function syncMolliePayment(admin: Admin, apiKey: string, paymentId: string): Promise<SyncResult> {
  const res = await getMolliePayment(apiKey, paymentId);
  if (!res.ok) {
    if (res.status === 404 || res.status === 410) return { kind: "mollie_not_found" };
    return { kind: "temporary_error" };
  }
  const payment = res.payment;
  const orders = admin as unknown as { from: (t: string) => any };

  let { data: order, error } = await orders.from("orders").select(COLUMNS).eq("mollie_payment_id", payment.id).limit(1).maybeSingle();
  if (error) { console.error("[payment-sync] order lookup failed", error.message); return { kind: "temporary_error" }; }
  if (!order) {
    // A newer payment replaced this one on the order ("opnieuw betalen"): find the order through the payment metadata.
    const metaId = payment.metadata?.order_id;
    if (metaId && UUID.test(metaId)) {
      const byMeta = await orders.from("orders").select(COLUMNS).eq("id", metaId).maybeSingle();
      if (byMeta.error) { console.error("[payment-sync] order lookup failed", byMeta.error.message); return { kind: "temporary_error" }; }
      if (byMeta.data && byMeta.data.order_number === payment.metadata?.order_number) order = byMeta.data;
      else if (byMeta.data) console.error(`[payment-sync] metadata mismatch for ${payment.id}: order ${metaId} has another order number`);
    }
  }
  if (!order) {
    console.error(`[payment-sync] NO ORDER FOUND for payment ${payment.id} (status ${payment.status}, metadata ${JSON.stringify(payment.metadata ?? null)})`);
    return { kind: "no_order" };
  }

  const state: OrderPayState = {
    status: order.status,
    payment_status: order.payment_status ?? null,
    payment_method: order.payment_method ?? null,
    mollie_payment_id: order.mollie_payment_id ?? null,
    total: Number(order.total),
    paid_at: order.paid_at ?? null,
    authorized_at: order.authorized_at ?? null,
    capture_before: order.capture_before ?? null,
    payment_note: order.payment_note ?? null,
    amount_refunded: Number(order.amount_refunded ?? 0),
    amount_charged_back: Number(order.amount_charged_back ?? 0),
  };
  const { patch, log } = decidePaymentUpdate(state, payment, new Date().toISOString());
  if (log) console.log(`[payment-sync] ${order.order_number} / ${payment.id}: ${log}`);
  if (patch) {
    // Compare the state we read: an overlapping paid webhook must not be overwritten
    // by an expired webhook that started while the order was still pending.
    let update = orders.from("orders").update(patch).eq("id", order.id).eq("status", order.status);
    for (const column of ["payment_status", "mollie_payment_id", "paid_at"]) {
      update = order[column] == null ? update.is(column, null) : update.eq(column, order[column]);
    }
    const upd = await update.select("id");
    if (upd.error) { console.error("[payment-sync] order update failed", upd.error.message); return { kind: "temporary_error" }; }
    if (!upd.data?.length) {
      console.log(`[payment-sync] ${order.order_number}: another request updated this order; retry with its current state`);
      return { kind: "temporary_error" };
    }
    if (patch.payment_note) console.error(`[payment-sync] ${order.order_number}: ${patch.payment_note}`);
  }

  const after = { ...state, ...(patch ?? {}) };
  const fresh = (iso: string | null) => !!iso && Date.now() - new Date(iso).getTime() < MAIL_WINDOW_MS;
  if (isOrderPaid(after) && fresh(after.paid_at)) await sendOrderMails(admin, order.id, "paid");
  else if (after.status === "authorized" && fresh(after.authorized_at)) await sendOrderMails(admin, order.id, "authorized");
  // A payment that just failed, expired or was cancelled: the shop gets a call-back alert, the customer the alternatives.
  else if (patch?.status === "cancelled" && fresh(order.created_at ?? null)) await sendOrderMails(admin, order.id, "failed", payment.status);

  return { kind: patch ? "updated" : "unchanged", orderId: order.id };
}
