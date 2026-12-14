import { test } from "node:test";
import assert from "node:assert/strict";
import { isSale, isFailed, periodFigures, outstanding, topProducts, needsFollowUp, methodBreakdown, reservationToSchedule, type AdminOrder } from "./admin-metrics";

const now = new Date("2026-12-14T12:00:00Z");
const o = (p: Partial<AdminOrder>): AdminOrder => ({ id: Math.random().toString(36), status: "pending", total: 0, created_at: "2026-12-10T10:00:00Z", ...p });

const paid = o({ status: "paid", paid_at: "2026-12-10T10:05:00Z", total: 4500, payment_method: "ideal", items: [{ slug: "a", name: "A", qty: 1 }] });
const shippedManual = o({ status: "shipped", total: 50, payment_method: "banktransfer", items: [{ slug: "p", name: "Part", qty: 2 }] });
const cancelledKlarna = o({ status: "cancelled", payment_status: "canceled", total: 5000, payment_method: "klarna", mollie_payment_id: "tr_1" });
const testOrder = o({ status: "paid", paid_at: "2026-12-10T10:05:00Z", total: 9999, is_test: true });
const reservation = o({ status: "paid", paid_at: "2026-12-11T10:00:00Z", total: 250, payment_method: "ideal", items: [{ slug: "b", name: "Aanbetaling reservering B", qty: 1, options: { reservation: true, remaining: 4750 } }] });
const openTransfer = o({ status: "pending", total: 3000, payment_method: "banktransfer" });

test("only received money counts as a sale; cancelled and test orders never do", () => {
  assert.ok(isSale(paid) && isSale(shippedManual) && isSale(reservation));
  assert.ok(!isSale(cancelledKlarna) && !isSale(testOrder) && !isSale(openTransfer));
  assert.ok(isFailed(cancelledKlarna) && !isFailed(paid));
});

test("period figures: revenue, units (qty, not quantity), reservations and failed value", () => {
  const f = periodFigures([paid, shippedManual, cancelledKlarna, testOrder, reservation, openTransfer], new Date("2026-12-01"), new Date("2027-01-01"));
  assert.equal(f.revenue, 4500 + 50 + 250);
  assert.equal(f.sales, 3);
  assert.equal(f.units, 1 + 2);
  assert.equal(f.reservations, 1);
  assert.equal(f.failed, 1);
  assert.equal(f.failedValue, 5000);
});

test("outstanding money: open transfers and reservation balances", () => {
  assert.deepEqual(outstanding([openTransfer, reservation, paid]), { transfers: 3000, reservations: 4750 });
  assert.ok(reservationToSchedule(reservation));
});

test("top products count qty and skip reservations and cancelled orders", () => {
  assert.deepEqual(topProducts([paid, shippedManual, cancelledKlarna, reservation]), [{ name: "Part", qty: 2 }, { name: "A", qty: 1 }]);
});

test("follow-up only for recent failed orders not yet followed up", () => {
  assert.ok(needsFollowUp(cancelledKlarna, now.getTime()));
  assert.ok(!needsFollowUp({ ...cancelledKlarna, followed_up_at: "2026-12-11T00:00:00Z" }, now.getTime()));
  assert.ok(!needsFollowUp({ ...cancelledKlarna, created_at: "2026-11-01T00:00:00Z" }, now.getTime()));
});

test("method breakdown", () => {
  const k = methodBreakdown([paid, cancelledKlarna, testOrder]).find((m) => m.method === "klarna");
  assert.deepEqual(k, { method: "klarna", started: 1, paid: 0, failed: 1 });
});

import { likelyBotSessions } from "./admin-metrics";
test("one-page direct desktop visits from abroad are likely bots; Dutch or multi-page visits are not", () => {
  const s = likelyBotSessions([
    { session_id: "us", source: "Direct verkeer", device: "desktop", country: "US" },
    { session_id: "nl", source: "Direct verkeer", device: "desktop", country: "NL" },
    { session_id: "us2", source: "Direct verkeer", device: "desktop", country: "US" },
    { session_id: "us2", source: "Direct verkeer", device: "desktop", country: "US" },
    { session_id: "mob", source: "Direct verkeer", device: "mobile", country: "US" },
    { session_id: "seo", source: "Zoekmachines", device: "desktop", country: "US" },
    { session_id: "none", source: "Direct verkeer", device: "desktop", country: null },
  ]);
  assert.deepEqual([...s].sort(), ["none", "us"]);
});
