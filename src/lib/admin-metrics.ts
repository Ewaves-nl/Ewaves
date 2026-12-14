/**
 * Order figures for the admin dashboard and statistics. Pure, so the rules are testable:
 * only money that really came in counts as revenue, test orders never count, and
 * cancelled or abandoned checkouts are never a sale.
 */
import { isOrderPaid, captureDeadline, daysUntil } from "./payment-state";

export type AdminOrder = {
  id: string;
  order_number?: string;
  status: string;
  payment_status?: string | null;
  payment_method?: string | null;
  mollie_payment_id?: string | null;
  paid_at?: string | null;
  authorized_at?: string | null;
  capture_before?: string | null;
  total: number | string;
  items?: unknown;
  created_at: string;
  is_test?: boolean | null;
  followed_up_at?: string | null;
  customer_name?: string;
  customer_phone?: string | null;
  customer_email?: string;
};

type Item = { slug?: string; name?: string; qty?: number; quantity?: number; price?: number; options?: { reservation?: boolean; remaining?: number } | null };

export const itemsOf = (o: Pick<AdminOrder, "items">): Item[] => (Array.isArray(o.items) ? (o.items as Item[]) : []);
export const qtyOf = (it: Item) => Number(it.qty ?? it.quantity ?? 1) || 1;
export const isReservation = (o: Pick<AdminOrder, "items">) => itemsOf(o).some((it) => it.options?.reservation);
/** Amount still due at pickup for the reservations in this order. */
export const reservationRemaining = (o: Pick<AdminOrder, "items">) =>
  itemsOf(o).reduce((s, it) => s + (it.options?.reservation ? Number(it.options.remaining ?? 0) : 0), 0);

/** Money received: paid online, or marked processing/shipped by the shop (manual payments). */
export function isSale(o: AdminOrder): boolean {
  if (o.is_test) return false;
  return isOrderPaid({ status: o.status, payment_status: o.payment_status ?? null, paid_at: o.paid_at ?? null })
    || o.status === "processing" || o.status === "shipped";
}
/** Approved pay-later order that still has to be collected (capture). */
export const isAuthorized = (o: AdminOrder) => !o.is_test && o.status === "authorized";
export const isFailed = (o: AdminOrder) =>
  !o.is_test && !isSale(o) && (o.status === "cancelled" || ["failed", "canceled", "expired"].includes(o.payment_status ?? ""));

const WAIT_HOURS = 48;
export function waitingForTransfer(o: AdminOrder, now = Date.now()): boolean {
  return !o.is_test && o.status === "pending" && !o.mollie_payment_id && o.payment_method === "banktransfer"
    && now - new Date(o.created_at).getTime() > WAIT_HOURS * 3600000;
}
export const FOLLOW_UP_DAYS = 14;
export function needsFollowUp(o: AdminOrder, now = Date.now()): boolean {
  return isFailed(o) && !o.followed_up_at && now - new Date(o.created_at).getTime() < FOLLOW_UP_DAYS * 86400000;
}
export function authorizationExpiresSoon(o: AdminOrder, days = 7, now = new Date()): boolean {
  if (!isAuthorized(o)) return false;
  const d = captureDeadline({ capture_before: o.capture_before ?? null, authorized_at: o.authorized_at ?? null });
  return !!d && daysUntil(d, now) <= days;
}
/** Paid reservation whose motorcycle has not been handed over yet (status not processing/shipped). */
export const reservationToSchedule = (o: AdminOrder) =>
  isReservation(o) && !o.is_test && isOrderPaid({ status: o.status, payment_status: o.payment_status ?? null, paid_at: o.paid_at ?? null })
  && o.status !== "processing" && o.status !== "shipped";

export type PeriodFigures = { revenue: number; sales: number; units: number; avgOrder: number; reservations: number; failed: number; failedValue: number };

export function periodFigures(orders: AdminOrder[], from: Date, to: Date): PeriodFigures {
  const inRange = orders.filter((o) => { const t = new Date(o.created_at).getTime(); return t >= from.getTime() && t < to.getTime(); });
  const sales = inRange.filter(isSale);
  const revenue = sales.reduce((s, o) => s + Number(o.total), 0);
  const failed = inRange.filter(isFailed);
  return {
    revenue,
    sales: sales.length,
    units: sales.reduce((s, o) => s + itemsOf(o).reduce((n, it) => n + (it.options?.reservation ? 0 : qtyOf(it)), 0), 0),
    avgOrder: sales.length ? revenue / sales.length : 0,
    reservations: sales.filter(isReservation).length,
    failed: failed.length,
    failedValue: failed.reduce((s, o) => s + Number(o.total), 0),
  };
}

export function monthRange(offset = 0, now = new Date()): [Date, Date] {
  const from = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const to = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  return [from, to];
}

/** Money that is agreed but not received yet: open transfers/appointments and reservation balances. */
export function outstanding(orders: AdminOrder[]): { transfers: number; reservations: number } {
  const transfers = orders
    .filter((o) => !o.is_test && o.status === "pending" && !o.mollie_payment_id && (o.payment_method === "banktransfer" || o.payment_method === "afspraak"))
    .reduce((s, o) => s + Number(o.total), 0);
  const reservations = orders.filter(reservationToSchedule).reduce((s, o) => s + reservationRemaining(o), 0);
  return { transfers, reservations };
}

/** Units sold per product (reservations excluded until the motorcycle is handed over). */
export function topProducts(orders: AdminOrder[], max = 5): Array<{ name: string; qty: number }> {
  const counts = new Map<string, { name: string; qty: number }>();
  for (const o of orders.filter(isSale)) {
    for (const it of itemsOf(o)) {
      if (it.options?.reservation) continue;
      const k = it.slug || it.name || "onbekend";
      const cur = counts.get(k) ?? { name: it.name || k, qty: 0 };
      cur.qty += qtyOf(it);
      counts.set(k, cur);
    }
  }
  return [...counts.values()].sort((a, b) => b.qty - a.qty).slice(0, max);
}

/** Started, paid and failed orders per payment method (methods as stored on the order). */
export function methodBreakdown(orders: AdminOrder[]): Array<{ method: string; started: number; paid: number; failed: number }> {
  const m = new Map<string, { method: string; started: number; paid: number; failed: number }>();
  for (const o of orders) {
    if (o.is_test) continue;
    const key = o.payment_method || "onbekend";
    const e = m.get(key) ?? { method: key, started: 0, paid: 0, failed: 0 };
    e.started++;
    if (isSale(o) || isAuthorized(o)) e.paid++;
    else if (isFailed(o)) e.failed++;
    m.set(key, e);
  }
  return [...m.values()].sort((a, b) => b.started - a.started);
}

/** Countries the shop sells to; desktop one-page "direct" visits from elsewhere are almost always datacenter bots. */
export const HOME_COUNTRIES = new Set(["NL", "BE", "DE", "LU"]);

type SessionPv = { session_id: string; source?: string | null; device?: string | null; country?: string | null };

/**
 * Sessions that look like bots although their user agent looked human: one page view, no referrer
 * ("Direct verkeer"), on desktop, from outside the countries we deliver to (or without a country).
 */
export function likelyBotSessions(pvs: SessionPv[]): Set<string> {
  const sessions = new Map<string, { n: number; pv: SessionPv }>();
  for (const p of pvs) {
    const s = sessions.get(p.session_id);
    if (s) s.n++; else sessions.set(p.session_id, { n: 1, pv: p });
  }
  const out = new Set<string>();
  for (const [id, { n, pv }] of sessions) {
    if (n === 1 && pv.source === "Direct verkeer" && pv.device === "desktop" && !HOME_COUNTRIES.has(pv.country ?? "")) out.add(id);
  }
  return out;
}
