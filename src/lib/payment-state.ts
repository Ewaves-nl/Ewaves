/**
 * Decides how a Mollie payment changes an order. Pure, so the rules are testable:
 * an order is never downgraded once paid, and a payment that is not the order's
 * current one can only make it paid/authorized, never cancel it.
 */
export type OrderPayState = {
  status: string;
  payment_status: string | null;
  payment_method: string | null;
  mollie_payment_id: string | null;
  total: number;
  paid_at: string | null;
  authorized_at: string | null;
  capture_before: string | null;
  payment_note: string | null;
  amount_refunded: number;
  amount_charged_back: number;
};

type Money = { value: string; currency: string };
export type MolliePaymentLite = {
  id: string;
  status: string;
  method?: string | null;
  amount: Money;
  amountRefunded?: Money | null;
  amountChargedBack?: Money | null;
  paidAt?: string | null;
  authorizedAt?: string | null;
  captureBefore?: string | null;
};

/** Days Mollie keeps an authorization open when it does not report its own deadline. */
export const AUTHORIZATION_DAYS = 28;
const FULFILMENT = new Set(["processing", "shipped"]);
const cents = (n: number | string) => Math.round(Number(n) * 100);

export function isOrderPaid(o: Pick<OrderPayState, "status" | "payment_status" | "paid_at">): boolean {
  return !!o.paid_at || o.payment_status === "paid" || o.status === "paid";
}

export function amountMatches(p: MolliePaymentLite, total: number): boolean {
  return p.amount.currency === "EUR" && cents(p.amount.value) === cents(total);
}

export function captureDeadline(o: Pick<OrderPayState, "capture_before" | "authorized_at">): Date | null {
  if (o.capture_before) return new Date(o.capture_before);
  if (o.authorized_at) return new Date(new Date(o.authorized_at).getTime() + AUTHORIZATION_DAYS * 86400000);
  return null;
}

export function daysUntil(date: Date, now: Date = new Date()): number {
  return Math.floor((date.getTime() - now.getTime()) / 86400000);
}

export type PaymentDecision = { patch: Partial<OrderPayState> | null; log: string | null };

export function decidePaymentUpdate(o: OrderPayState, p: MolliePaymentLite, nowIso: string): PaymentDecision {
  const current = p.id === o.mollie_payment_id;
  const paid = isOrderPaid(o);
  const patch: Partial<OrderPayState> = {};
  let log: string | null = null;
  const addNote = (text: string) => {
    const existing = patch.payment_note ?? o.payment_note;
    if (existing?.includes(text)) return;
    patch.payment_note = existing ? `${existing} | ${text}` : text;
  };
  const mismatch = () => {
    if (!amountMatches(p, o.total)) {
      addNote(`Bedrag wijkt af: betaald ${p.amount.currency} ${p.amount.value}, bestelling € ${Number(o.total).toFixed(2)}`);
    }
  };

  if (p.status === "paid") {
    if (!paid) {
      patch.payment_status = "paid";
      patch.paid_at = p.paidAt ?? nowIso;
      patch.mollie_payment_id = p.id;
      if (p.method) patch.payment_method = p.method;
      if (!FULFILMENT.has(o.status)) patch.status = "paid";
      mismatch();
    } else if (!current) {
      addNote(`Tweede betaling ontvangen (${p.id}): controleer op dubbele betaling`);
      log = "second paid payment for an order that is already paid";
    }
  } else if (p.status === "authorized") {
    if (paid) {
      log = "authorized payment ignored: order already paid";
    } else if (o.status === "authorized" && !current) {
      addNote(`Tweede autorisatie ontvangen (${p.id}): niet innen zonder controle`);
      log = "second authorization for an order that is already authorized";
    } else {
      patch.status = "authorized";
      patch.payment_status = "authorized";
      patch.mollie_payment_id = p.id;
      patch.authorized_at = o.authorized_at && current ? o.authorized_at : (p.authorizedAt ?? nowIso);
      if (p.captureBefore) patch.capture_before = new Date(p.captureBefore).toISOString();
      if (p.method) patch.payment_method = p.method;
      mismatch();
    }
  } else if (p.status === "failed" || p.status === "expired" || p.status === "canceled") {
    if (!current) {
      log = `non-current payment ${p.status}: order left unchanged`;
    } else if (paid) {
      log = `payment ${p.status} ignored: order already paid`;
    } else {
      patch.payment_status = p.status;
      if (o.status === "pending" || o.status === "authorized") patch.status = "cancelled";
    }
  } else if (current && !paid && o.status !== "authorized") {
    patch.payment_status = p.status;
  }

  // Refunds and chargebacks belong to the payment the order was (or now is) paid with.
  if (p.id === (patch.mollie_payment_id ?? o.mollie_payment_id)) {
    patch.amount_refunded = Number(p.amountRefunded?.value ?? 0);
    patch.amount_charged_back = Number(p.amountChargedBack?.value ?? 0);
  }

  const changed: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    const before = (o as Record<string, unknown>)[k];
    const same =
      typeof v === "number" ? Number(before ?? 0) === v
      : (k === "paid_at" || k === "authorized_at" || k === "capture_before") && before && v ? new Date(String(before)).getTime() === new Date(String(v)).getTime()
      : before === v;
    if (!same) changed[k] = v;
  }
  return { patch: Object.keys(changed).length ? (changed as Partial<OrderPayState>) : null, log };
}
