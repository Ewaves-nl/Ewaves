import { test } from "node:test";
import assert from "node:assert/strict";
import { sendOrderMails } from "./order-mail.server";

function mailStore(failQueue = false, suppressedCustomer = false) {
  const claims = new Set<string>();
  const logs: Array<Record<string, unknown>> = [];
  const queued: Array<Record<string, unknown>> = [];
  const order = {
    id: "00000000-0000-4000-8000-000000000001", order_number: "EW-TEST", access_token: "test-token",
    customer_name: "Test Klant", customer_email: "klant@example.com", customer_phone: "0612345678",
    billing_address: "Teststraat 1", billing_postal_code: "2103 LT", billing_city: "Heemstede", billing_country: "NL",
    payment_method: "banktransfer", items: [{ name: "Testonderdeel", qty: 2, price: 100 }],
    subtotal: 200, total: 200, notes: null, discount_code: null, discount_amount: 0, payment_note: null,
  };
  const admin = {
    from(table: string) {
      if (table === "order_emails") return {
        insert(row: { kind: string }) {
          if (claims.has(row.kind)) return { error: { code: "23505" } };
          claims.add(row.kind);
          return { error: null };
        },
        delete() { return { eq() { return { eq(_column: string, kind: string) { claims.delete(kind); return { error: null }; } }; } }; },
      };
      if (table === "email_send_log") return { insert(row: Record<string, unknown>) { logs.push(row); return { error: null }; } };
      return {
        select() { return { eq(_column: string, value: unknown) { return { async maybeSingle() {
          if (table === "orders") return { data: order, error: null };
          if (table === "site_settings") return { data: { content: { company: { email: "winkel@example.com", iban: "TEST-IBAN", iban_name: "Testwinkel" } } }, error: null };
          if (table === "suppressed_emails") return { data: suppressedCustomer && value === order.customer_email ? { id: "suppressed" } : null, error: null };
          if (table === "email_unsubscribe_tokens") return { data: { token: "test-unsubscribe", used_at: null }, error: null };
          throw new Error(`Unexpected table: ${table}`);
        } }; } }; },
      };
    },
    async rpc(_name: string, args: { payload: Record<string, unknown> }) {
      if (failQueue) return { error: { message: "Test queue failure" } };
      queued.push(args.payload);
      return { error: null };
    },
  } as unknown as Parameters<typeof sendOrderMails>[0];
  return { admin, claims, logs, queued, order };
}

test("repeated order confirmation queues each customer/shop mail only once", async () => {
  const store = mailStore();
  await sendOrderMails(store.admin, store.order.id, "manual");
  await sendOrderMails(store.admin, store.order.id, "manual");
  assert.equal(store.queued.length, 2);
  assert.equal(store.claims.size, 2);
  assert.deepEqual(store.queued.map((q) => q['to']), ["klant@example.com", "winkel@example.com"]);
  assert.deepEqual(store.logs.map((l) => l['metadata']), [
    { order_id: store.order.id, order_mail_kind: "customer_manual" },
    { order_id: store.order.id, order_mail_kind: "shop_manual" },
  ]);
  assert.match(String(store.queued[0]?.['text']), /TEST-IBAN/);
  assert.match(String(store.queued[0]?.['text']), /EW-TEST/);
  assert.equal(store.queued[0]?.['reply_to'], "winkel@example.com");
});

test("failed queueing releases claims so the order can be retried", async () => {
  const store = mailStore(true);
  await sendOrderMails(store.admin, store.order.id, "paid");
  assert.equal(store.claims.size, 0);
  assert.equal(store.queued.length, 0);
  assert.equal(store.logs.filter((l) => l['status'] === "failed").length, 2);
});

test("suppressed customer receives no confirmation, shop still receives notification", async () => {
  const store = mailStore(false, true);
  await sendOrderMails(store.admin, store.order.id, "authorized");
  assert.equal(store.queued.length, 1);
  assert.equal(store.queued[0]?.['to'], "winkel@example.com");
  assert.equal(store.logs[0]?.['status'], "suppressed");
});