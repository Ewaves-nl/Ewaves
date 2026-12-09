import { test } from "node:test";
import assert from "node:assert/strict";
import { decidePaymentUpdate, type OrderPayState, type MolliePaymentLite } from "./payment-state";
import { onlineMethodsFor } from "./payment-methods";

const NOW = "2026-12-09T12:00:00.000Z";
const order = (o: Partial<OrderPayState> = {}): OrderPayState => ({
  status: "pending", payment_status: "open", payment_method: "mollie", mollie_payment_id: "tr_new", total: 100,
  paid_at: null, authorized_at: null, capture_before: null, payment_note: null, amount_refunded: 0, amount_charged_back: 0, ...o,
});
const pay = (p: Partial<MolliePaymentLite> = {}): MolliePaymentLite => ({
  id: "tr_new", status: "paid", method: "ideal", amount: { value: "100.00", currency: "EUR" }, ...p,
});

test("paid payment marks the order paid with paid_at", () => {
  const { patch } = decidePaymentUpdate(order(), pay({ paidAt: "2026-12-09T11:00:00+00:00" }), NOW);
  assert.equal(patch?.status, "paid");
  assert.equal(patch?.payment_status, "paid");
  assert.equal(patch?.paid_at, "2026-12-09T11:00:00+00:00");
  assert.equal(patch?.payment_note, undefined);
});

test("late paid webhook of an OLD payment still marks the order paid", () => {
  const { patch } = decidePaymentUpdate(order({ status: "cancelled", payment_status: "expired" }), pay({ id: "tr_old" }), NOW);
  assert.equal(patch?.status, "paid");
  assert.equal(patch?.mollie_payment_id, "tr_old");
});

test("a paid order is never downgraded by an expired/canceled/failed payment", () => {
  for (const status of ["expired", "canceled", "failed"]) {
    const paidOrder = order({ status: "paid", payment_status: "paid", paid_at: NOW });
    assert.equal(decidePaymentUpdate(paidOrder, pay({ id: "tr_old", status }), NOW).patch, null);
    assert.equal(decidePaymentUpdate(paidOrder, pay({ status }), NOW).patch, null);
  }
});

test("a non-current failed payment does not change an open order", () => {
  assert.equal(decidePaymentUpdate(order(), pay({ id: "tr_old", status: "expired" }), NOW).patch, null);
});

test("current failed payment cancels a pending order", () => {
  const { patch } = decidePaymentUpdate(order(), pay({ status: "expired" }), NOW);
  assert.equal(patch?.status, "cancelled");
  assert.equal(patch?.payment_status, "expired");
});

test("amount mismatch is paid but flagged", () => {
  const { patch } = decidePaymentUpdate(order(), pay({ amount: { value: "90.00", currency: "EUR" } }), NOW);
  assert.equal(patch?.status, "paid");
  assert.match(String(patch?.payment_note), /Bedrag wijkt af/);
});

test("authorized maps to order status authorized, not pending", () => {
  const { patch } = decidePaymentUpdate(order(), pay({ status: "authorized", method: "klarna", captureBefore: "2027-01-06T12:00:00+00:00" }), NOW);
  assert.equal(patch?.status, "authorized");
  assert.equal(patch?.payment_status, "authorized");
  assert.equal(patch?.capture_before, "2027-01-06T12:00:00.000Z");
});

test("the same webhook twice changes nothing the second time", () => {
  const o = order();
  const p = pay({ paidAt: NOW });
  const first = decidePaymentUpdate(o, p, NOW);
  const second = decidePaymentUpdate({ ...o, ...first.patch } as OrderPayState, p, NOW);
  assert.equal(second.patch, null);
});

test("refund and chargeback amounts are stored", () => {
  const paidOrder = order({ status: "paid", payment_status: "paid", paid_at: NOW });
  const { patch } = decidePaymentUpdate(paidOrder, pay({ amountRefunded: { value: "25.00", currency: "EUR" }, amountChargedBack: { value: "10.00", currency: "EUR" } }), NOW);
  assert.deepEqual(patch, { amount_refunded: 25, amount_charged_back: 10 });
});

test("an admin fulfilment status survives the paid webhook", () => {
  const { patch } = decidePaymentUpdate(order({ status: "shipped" }), pay(), NOW);
  assert.equal(patch?.status, undefined);
  assert.equal(patch?.payment_status, "paid");
});

test("method limits: in3 up to 5000, Riverty up to 2500, creditcard up to 10000, Klarna up to 14000", () => {
  const ids = (t: number) => onlineMethodsFor(t).available.map((m) => m.id);
  assert.ok(ids(2500).includes("riverty"));
  assert.ok(!ids(2500.01).includes("riverty"));
  assert.ok(ids(5000).includes("in3"));
  assert.ok(!ids(5000.01).includes("in3"));
  assert.ok(ids(10000).includes("creditcard"));
  assert.ok(!ids(10000.01).includes("creditcard"));
  assert.ok(ids(14000).includes("klarna"));
  assert.ok(!ids(14000.01).includes("klarna"));
  assert.deepEqual(ids(20000), ["ideal", "paybybank"]);
});
