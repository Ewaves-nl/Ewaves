import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPaymentPayload, createPaymentFor, cancelPaymentIfOpen, type PayableOrder } from "./mollie.server";

const order: PayableOrder = {
  id: "00000000-0000-4000-8000-000000000001", order_number: "EW-TEST", access_token: "test-token",
  customer_name: "Test Klant", customer_email: "test@example.com", customer_phone: "0613793079",
  billing_address: "Teststraat 1", billing_postal_code: "2103lt", billing_city: "Heemstede", billing_country: "Nederland",
  total: 4648.99, discount_code: null, discount_amount: 0,
  items: [{ name: "Motor met kenteken", qty: 1, price: 4648.99 }],
};

test("first and resumed payments retain product lines and both addresses", () => {
  const payload = buildPaymentPayload(order, "https://ewaves.nl");
  assert.deepEqual(payload['amount'], { currency: "EUR", value: "4648.99" });
  assert.deepEqual(payload['shippingAddress'], payload['billingAddress']);
  assert.equal((payload['billingAddress'] as Record<string, string>)['postalCode'], "2103 LT");
  const lines = payload['lines'] as Array<{ totalAmount: { value: string } }>;
  assert.equal(lines.reduce((sum, l) => sum + Math.round(Number(l.totalAmount.value) * 100), 0), 464899);
});

test("422 retries never remove product lines or addresses", async () => {
  const originalFetch = globalThis.fetch;
  const bodies: Array<Record<string, unknown>> = [];
  globalThis.fetch = async (_input, init) => {
    bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return Response.json({ detail: "Test validation error" }, { status: 422 });
  };
  try {
    assert.equal(await createPaymentFor("test-key", order, "https://ewaves.nl", "first"), null);
    assert.equal(bodies.length, 2);
    for (const body of bodies) {
      assert.ok(Array.isArray(body['lines']));
      assert.ok(body['billingAddress']);
      assert.ok(body['shippingAddress']);
    }
    assert.equal((bodies[1]?.['billingAddress'] as Record<string, string>)['phone'], undefined);
  } finally { globalThis.fetch = originalFetch; }
});

test("cannot cancel an un-cancelable open payment", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 204 }); };
  try {
    assert.equal(await cancelPaymentIfOpen("test-key", { id: "tr_test", status: "open", amount: { currency: "EUR", value: "100.00" }, isCancelable: false }), false);
    assert.equal(calls, 0);
    assert.equal(await cancelPaymentIfOpen("test-key", { id: "tr_test", status: "open", amount: { currency: "EUR", value: "100.00" }, isCancelable: true }), true);
    assert.equal(calls, 1);
  } finally { globalThis.fetch = originalFetch; }
});

test("failed cancellation cannot authorize starting a second payment", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ detail: "Not cancelable" }, { status: 422 });
  try {
    assert.equal(await cancelPaymentIfOpen("test-key", { id: "tr_test", status: "open", amount: { currency: "EUR", value: "100.00" }, isCancelable: true }), false);
  } finally { globalThis.fetch = originalFetch; }
});