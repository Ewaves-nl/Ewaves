import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { sendOrderMails } from "./order-mail.server";

type Sent = { to: string[]; from: string; reply_to?: string; subject: string; html: string; text: string };

let sent: Sent[] = [];
let failSend = false;
const realFetch = globalThis.fetch;

beforeEach(() => {
  sent = [];
  failSend = false;
  process.env.RESEND_API_KEY = "test-key";
  globalThis.fetch = (async (url: string, init?: { body?: string }) => {
    assert.equal(url, "https://api.resend.com/emails");
    if (failSend) return new Response("boom", { status: 500 });
    sent.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify({ id: "test" }), { status: 200 });
  }) as typeof fetch;
});
afterEach(() => { globalThis.fetch = realFetch; });

function mailStore(opts: { suppressedCustomer?: boolean; otherPaidOrder?: boolean; method?: string } = {}) {
  const claims = new Set<string>();
  const logs: Array<Record<string, unknown>> = [];
  const order = {
    id: "00000000-0000-4000-8000-000000000001", order_number: "EW-TEST", access_token: "test-token",
    customer_name: "Test Klant", customer_email: "klant@example.com", customer_phone: "0612345678",
    billing_address: "Teststraat 1", billing_postal_code: "2103 LT", billing_city: "Heemstede", billing_country: "NL",
    payment_method: opts.method ?? "banktransfer", items: [{ name: "Testonderdeel", qty: 2, price: 100 }],
    subtotal: 200, total: 200, notes: null, discount_code: null, discount_amount: 0, payment_note: null,
    created_at: new Date().toISOString(),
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
        select() {
          return {
            eq(_column: string, value: unknown) { return { async maybeSingle() {
              if (table === "orders") return { data: order, error: null };
              if (table === "site_settings") return { data: { content: { company: { email: "winkel@example.com", iban: "TEST-IBAN", iban_name: "Testwinkel" } } }, error: null };
              if (table === "suppressed_emails") return { data: opts.suppressedCustomer && value === order.customer_email ? { id: "suppressed" } : null, error: null };
              if (table === "email_unsubscribe_tokens") return { data: { token: "test-unsubscribe", used_at: null }, error: null };
              throw new Error(`Unexpected table: ${table}`);
            } }; },
            // Lookup of another paid order by the same customer (failed-payment follow-up).
            ilike() { return { neq() { return { gte() { return { or() { return { async limit() {
              return { data: opts.otherPaidOrder ? [{ id: "other" }] : [], error: null };
            } }; } }; } }; } }; },
          };
        },
      };
    },
  } as unknown as Parameters<typeof sendOrderMails>[0];
  return { admin, claims, logs, order };
}

test("repeated order confirmation sends each customer/shop mail only once", async () => {
  const store = mailStore();
  await sendOrderMails(store.admin, store.order.id, "manual");
  await sendOrderMails(store.admin, store.order.id, "manual");
  assert.equal(sent.length, 2);
  assert.equal(store.claims.size, 2);
  assert.deepEqual(sent.map((m) => m.to[0]), ["klant@example.com", "winkel@example.com"]);
  assert.deepEqual(store.logs.filter((l) => l["status"] === "sent").map((l) => l["metadata"]), [
    { order_id: store.order.id, order_mail_kind: "customer_manual" },
    { order_id: store.order.id, order_mail_kind: "shop_manual" },
  ]);
  assert.match(sent[0]!.text, /TEST-IBAN/);
  assert.match(sent[0]!.text, /EW-TEST/);
  assert.equal(sent[0]!.reply_to, "winkel@example.com");
});

test("failed sending releases claims so the order can be retried", async () => {
  const store = mailStore();
  failSend = true;
  await sendOrderMails(store.admin, store.order.id, "paid");
  assert.equal(store.claims.size, 0);
  assert.equal(sent.length, 0);
  assert.equal(store.logs.filter((l) => l["status"] === "failed").length, 2);
});

test("suppressed customer receives no confirmation, shop still receives notification", async () => {
  const store = mailStore({ suppressedCustomer: true });
  await sendOrderMails(store.admin, store.order.id, "authorized");
  assert.equal(sent.length, 1);
  assert.equal(sent[0]!.to[0], "winkel@example.com");
  assert.equal(store.logs[0]?.["status"], "suppressed");
});

test("failed payment: customer gets the alternatives, shop gets a call-back alert", async () => {
  const store = mailStore({ method: "klarna" });
  await sendOrderMails(store.admin, store.order.id, "failed", "canceled");
  assert.equal(sent.length, 2);
  assert.match(sent[0]!.subject, /nog niet betaald/);
  assert.match(sent[0]!.text, /Er is niets afgeschreven/);
  assert.match(sent[0]!.text, /TEST-IBAN/);
  assert.match(sent[0]!.text, /niet goedgekeurd/);
  assert.match(sent[1]!.subject, /Afgebroken bestelling EW-TEST: bel Test Klant/);
  assert.match(sent[1]!.html, /wa\.me\/31612345678/);
  assert.ok(store.claims.has("customer_failed") && store.claims.has("shop_failed"));
});

test("failed payment is not followed up when the customer paid another order", async () => {
  const store = mailStore({ otherPaidOrder: true });
  await sendOrderMails(store.admin, store.order.id, "failed", "expired");
  assert.equal(sent.length, 0);
});
