import { normalizePhone, normalizePostal, countryToCode } from "./contact-format";
import { balanceLines } from "./klarna";
import type { MolliePaymentLite } from "./payment-state";

const API = "https://api.mollie.com/v2";
export const PROD_ORIGIN = "https://ewaves.nl";
// Payment notifications always go to the live store (same database as previews).
export const WEBHOOK_URL = `${PROD_ORIGIN}/api/public/mollie-webhook`;
const VAT_RATE = 21;

export function safeOrigin(input: string): string {
  try {
    const u = new URL(input);
    const h = u.hostname.toLowerCase();
    const ok = u.protocol === "https:" && (h === "ewaves.nl" || h === "www.ewaves.nl" || h.endsWith(".lovable.app"));
    return ok ? u.origin : PROD_ORIGIN;
  } catch {
    return PROD_ORIGIN;
  }
}

export type MolliePayment = MolliePaymentLite & {
  isCancelable?: boolean;
  metadata?: { order_number?: string; order_id?: string } | null;
  _links?: { checkout?: { href?: string } };
};

function headers(apiKey: string, idempotencyKey?: string): Record<string, string> {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
  };
}

/** Returns the payment, or the HTTP status when Mollie did not return one. */
export async function getMolliePayment(apiKey: string, id: string): Promise<{ ok: true; payment: MolliePayment } | { ok: false; status: number }> {
  let res: Response;
  try {
    res = await fetch(`${API}/payments/${encodeURIComponent(id)}`, { headers: headers(apiKey) });
  } catch (e) {
    console.error("[mollie] payment fetch network error", e);
    return { ok: false, status: 503 };
  }
  if (!res.ok) {
    console.error(`[mollie] fetch payment ${id} failed [${res.status}]: ${await res.text()}`);
    return { ok: false, status: res.status };
  }
  return { ok: true, payment: (await res.json()) as MolliePayment };
}

/** Cancels a payment that is still open, so an order never has two open payments. */
export async function cancelPaymentIfOpen(apiKey: string, payment: MolliePayment): Promise<void> {
  if (!payment.isCancelable) return;
  try {
    const res = await fetch(`${API}/payments/${encodeURIComponent(payment.id)}`, { method: "DELETE", headers: headers(apiKey) });
    if (!res.ok) console.error(`[mollie] cancel ${payment.id} failed [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("[mollie] cancel network error", e);
  }
}

/** Collects the full authorized amount (Klarna, in3, Riverty). The webhook then reports "paid". */
export async function capturePayment(apiKey: string, paymentId: string): Promise<{ ok: true } | { ok: false; status: number; detail: string }> {
  try {
    const res = await fetch(`${API}/payments/${encodeURIComponent(paymentId)}/captures`, {
      method: "POST",
      headers: headers(apiKey, `capture-${paymentId}`),
      body: JSON.stringify({ description: "Volledige inning" }),
    });
    if (!res.ok) {
      const detail = await res.text();
      console.error(`[mollie] capture ${paymentId} failed [${res.status}]: ${detail}`);
      return { ok: false, status: res.status, detail };
    }
    return { ok: true };
  } catch (e) {
    console.error("[mollie] capture network error", e);
    return { ok: false, status: 503, detail: "network" };
  }
}

export type PayableItem = { name: string; brand?: string | null; qty?: number; quantity?: number; price: number; options?: unknown };
export type PayableOrder = {
  id: string;
  order_number: string;
  access_token: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  billing_address: string;
  billing_postal_code: string;
  billing_city: string;
  billing_country: string;
  total: number;
  discount_code: string | null;
  discount_amount: number;
  items: PayableItem[];
};

const money = (n: number) => ({ currency: "EUR", value: n.toFixed(2) });
const vatOf = (gross: number) => Math.round((gross * VAT_RATE * 100) / (100 + VAT_RATE)) / 100;
const round2 = (n: number) => Math.round(n * 100) / 100;
function hash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** One payload builder for first payments and "opnieuw betalen", so Klarna/in3/Riverty always get lines and addresses. */
export function buildPaymentPayload(order: PayableOrder, origin: string): Record<string, unknown> {
  const total = round2(Number(order.total));
  const cc = countryToCode(order.billing_country);
  const nameParts = order.customer_name.trim().split(/\s+/);
  const givenName = nameParts[0] || order.customer_name.trim();
  const familyName = nameParts.slice(1).join(" ") || givenName;

  type Line = { type: string; description: string; quantity: number; unitPrice: ReturnType<typeof money>; totalAmount: ReturnType<typeof money>; vatRate: string; vatAmount: ReturnType<typeof money> };
  let lines: Line[] = order.items.map((it) => {
    const qty = Math.max(1, Math.round(Number(it.qty ?? it.quantity ?? 1)));
    const lineTotal = round2(Number(it.price) * qty);
    return {
      type: "physical",
      description: `${it.brand ? `${it.brand} ` : ""}${it.name}${(it.options as { withPlate?: boolean } | null | undefined)?.withPlate ? " (met kenteken)" : ""}`.trim().slice(0, 250) || "Product",
      quantity: qty,
      unitPrice: money(Number(it.price)),
      totalAmount: money(lineTotal),
      vatRate: VAT_RATE.toFixed(2),
      vatAmount: money(vatOf(lineTotal)),
    };
  });
  const discount = round2(Number(order.discount_amount || 0));
  if (discount > 0) {
    lines.push({
      type: "discount",
      description: order.discount_code ? `Kortingscode ${order.discount_code}` : "Korting",
      quantity: 1,
      unitPrice: money(-discount),
      totalAmount: money(-discount),
      vatRate: VAT_RATE.toFixed(2),
      vatAmount: money(-vatOf(discount)),
    });
  }
  const sum = lines.reduce((s, l) => s + Math.round(Number(l.totalAmount.value) * 100), 0);
  if (lines.length === 0 || Math.abs(sum - Math.round(total * 100)) > 100) {
    // Stored lines do not add up to the order total (e.g. edited by hand): send one line for the whole order.
    lines = [{ type: "physical", description: `Bestelling ${order.order_number}`, quantity: 1, unitPrice: money(total), totalAmount: money(total), vatRate: VAT_RATE.toFixed(2), vatAmount: money(vatOf(total)) }];
  } else {
    lines = balanceLines(lines, total);
  }

  const billingAddress: Record<string, string> = {
    givenName,
    familyName,
    email: order.customer_email,
    streetAndNumber: order.billing_address,
    postalCode: normalizePostal(order.billing_postal_code, cc),
    city: order.billing_city,
    country: cc,
  };
  // Mollie rejects malformed phone numbers; only send a valid E.164 one.
  const e164 = normalizePhone(order.customer_phone, cc);
  if (e164) billingAddress["phone"] = e164;

  return {
    amount: money(total),
    description: `EWaves bestelling ${order.order_number}`,
    redirectUrl: `${safeOrigin(origin)}/betaling/${encodeURIComponent(order.order_number)}?t=${encodeURIComponent(order.access_token)}`,
    webhookUrl: WEBHOOK_URL,
    locale: cc === "BE" ? "nl_BE" : cc === "DE" ? "de_DE" : cc === "FR" ? "fr_FR" : "nl_NL",
    billingAddress,
    shippingAddress: { ...billingAddress },
    lines,
    metadata: { order_number: order.order_number, order_id: order.id },
  };
}

/**
 * Creates the payment. On a validation error it retries without the phone number
 * (lines and addresses kept, so pay-later methods stay available) and only as a
 * last resort without lines and addresses. `attempt` makes retries of the same
 * request idempotent at Mollie.
 */
export async function createPaymentFor(apiKey: string, order: PayableOrder, origin: string, attempt: string): Promise<MolliePayment | null> {
  const payload = buildPaymentPayload(order, origin);
  // Same order + same attempt + same body = same key, so a repeated request never creates a second payment.
  const post = (body: Record<string, unknown>) => {
    const json = JSON.stringify(body);
    return fetch(`${API}/payments`, { method: "POST", headers: headers(apiKey, `${order.id}-${hash(`${attempt}|${json}`)}`), body: json });
  };
  try {
    let res = await post(payload);
    if (res.status === 422) {
      console.error(`[mollie] 422 (attempt 1) for ${order.order_number}: ${await res.text()}`);
      const strip = (a: unknown) => { const c = { ...(a as Record<string, string>) }; delete c["phone"]; return c; };
      const retry = { ...payload, billingAddress: strip(payload["billingAddress"]), shippingAddress: strip(payload["shippingAddress"]) };
      res = await post(retry);
      if (res.status === 422) {
        console.error(`[mollie] 422 (attempt 2) for ${order.order_number}, falling back WITHOUT pay-later data: ${await res.text()}`);
        const fallback: Record<string, unknown> = { ...retry };
        delete fallback["billingAddress"];
        delete fallback["shippingAddress"];
        delete fallback["lines"];
        res = await post(fallback);
      }
    }
    if (!res.ok) {
      console.error(`[mollie] create payment failed for ${order.order_number} [${res.status}]: ${await res.text()}`);
      return null;
    }
    const payment = (await res.json()) as MolliePayment;
    if (!payment._links?.checkout?.href) {
      console.error(`[mollie] no checkout URL for ${order.order_number} (${payment.id}, ${payment.status})`);
      return null;
    }
    return payment;
  } catch (e) {
    console.error(`[mollie] create payment network error for ${order.order_number}`, e);
    return null;
  }
}
