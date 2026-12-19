import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isManualMethod } from "./payment-methods";
import { isOrderPaid } from "./payment-state";

const OptionsSchema = z
  .object({
    colorId: z.string().max(80).optional(),
    colorLabel: z.string().max(120).optional(),
    withPlate: z.boolean().optional(),
    fulfillment: z.enum(["deliver", "pickup"]).optional(),
    reservation: z.boolean().optional(),
  })
  .nullable()
  .optional();

const ItemInputSchema = z.object({
  slug: z.string().min(1).max(200),
  qty: z.number().int().min(1).max(50),
  options: OptionsSchema,
});

const CreatePaymentSchema = z.object({
  origin: z.string().url().max(200),
  customer: z.object({
    name: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(3).max(40),
  }),
  billing: z.object({
    address: z.string().trim().min(1).max(300),
    postal: z.string().trim().min(1).max(20),
    city: z.string().trim().min(1).max(100),
    country: z.string().trim().min(1).max(100),
  }),
  items: z.array(ItemInputSchema).min(1).max(100),
  notes: z.string().max(2000).optional().nullable(),
  idempotency_key: z.string().trim().min(8).max(80),
  discount_code: z.string().trim().max(60).optional().nullable(),
});

type Fail = { ok: false; kind: "discount" | "error" | "paid"; message: string };
const fail = (message: string, kind: Fail["kind"] = "error"): Fail => ({ ok: false, kind, message });
const GENERIC = "De betaling starten is niet gelukt. Er is niets afgeschreven. Probeer het opnieuw of neem contact met ons op.";

const ORDER_COLUMNS =
  "id, order_number, access_token, status, payment_status, payment_method, mollie_payment_id, paid_at, total, subtotal, items, customer_name, customer_email, customer_phone, billing_address, billing_postal_code, billing_city, billing_country, discount_code, discount_amount, shipping_cost, created_at";

type OrderRow = {
  id: string; order_number: string; access_token: string; status: string; payment_status: string | null; payment_method: string | null;
  mollie_payment_id: string | null; paid_at: string | null; total: number; subtotal: number; items: unknown;
  customer_name: string; customer_email: string; customer_phone: string; billing_address: string; billing_postal_code: string;
  billing_city: string; billing_country: string; discount_code: string | null; discount_amount: number; shipping_cost: number; created_at: string;
};

export const createMolliePayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CreatePaymentSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; order_number: string; access_token: string; checkout_url: string } | Fail> => {
    try {
      const apiKey = process.env["MOLLIE_API_KEY"];
      if (!apiKey) { console.error("[checkout] MOLLIE_API_KEY not configured"); return fail(GENERIC); }
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { overLimit, currentIp, LIMITS } = await import("./rate-limit.server");
      if (await overLimit(supabaseAdmin, "payment", currentIp(), LIMITS.payment.max, LIMITS.payment.window)) {
        return fail("Te veel betaalpogingen in korte tijd. Er is niets afgeschreven. Wacht tien minuten of neem contact met ons op.");
      }
      const { getMolliePayment, createPaymentFor, safeOrigin } = await import("./mollie.server");
      const { priceCart, discountFields } = await import("./order-create.server");
      const orders = supabaseAdmin as unknown as { from: (t: string) => any };

      // Idempotency: the same checkout attempt never creates a second order.
      let existing: OrderRow | null = null;
      {
        const { data: row, error } = await orders.from("orders").select(ORDER_COLUMNS).eq("idempotency_key", data.idempotency_key).maybeSingle();
        if (error) { console.error("[checkout] idempotency lookup failed", error.message); return fail(GENERIC); }
        existing = (row as OrderRow | null) ?? null;
      }
      if (existing) {
        const statusPage = `${safeOrigin(data.origin)}/betaling/${encodeURIComponent(existing.order_number)}?t=${encodeURIComponent(existing.access_token)}`;
        if (isOrderPaid(existing) || existing.status === "authorized") {
          return { ok: true, order_number: existing.order_number, access_token: existing.access_token, checkout_url: statusPage };
        }
        if (existing.mollie_payment_id) {
          const info = await getMolliePayment(apiKey, existing.mollie_payment_id);
          if (info.ok && (info.payment.status === "paid" || info.payment.status === "authorized")) {
            return { ok: true, order_number: existing.order_number, access_token: existing.access_token, checkout_url: statusPage };
          }
          const href = info.ok ? info.payment._links?.checkout?.href : undefined;
          if (info.ok && info.payment.status === "open" && href) {
            return { ok: true, order_number: existing.order_number, access_token: existing.access_token, checkout_url: href };
          }
          if (!info.ok && info.status !== 404 && info.status !== 410) return fail(GENERIC);
          if (info.ok && (info.payment.status === "open" || info.payment.status === "pending")) {
            return fail("Je eerdere betaling wordt nog verwerkt. Gebruik de bestelpagina om de status te bekijken, of probeer het later opnieuw. We starten geen tweede betaling.");
          }
        }
      }

      const priced = await priceCart(supabaseAdmin, data.items, data.discount_code, data.customer.email);
      if (!priced.ok) return priced;
      if (priced.total <= 0) return fail("Het totaal na korting is € 0,00. Online betalen is dan niet mogelijk; kies bankoverboeking of betaling bij afspraak.", "discount");

      const fields = {
        customer_name: data.customer.name,
        customer_email: data.customer.email,
        customer_phone: data.customer.phone,
        billing_address: data.billing.address,
        billing_postal_code: data.billing.postal,
        billing_city: data.billing.city,
        billing_country: data.billing.country,
        items: priced.items,
        subtotal: priced.subtotal,
        total: priced.total,
        ...discountFields(priced.discount),
        shipping_cost: 0,
        notes: data.notes || null,
        status: "pending",
        payment_status: "open",
      };

      let order: OrderRow;
      if (existing) {
        const { data: row, error } = await orders.from("orders").update(fields).eq("id", existing.id).select(ORDER_COLUMNS).single();
        if (error || !row) { console.error("[checkout] order update failed", error?.message); return fail(GENERIC); }
        order = row as OrderRow;
      } else {
        const { data: row, error } = await orders.from("orders").insert({ ...fields, payment_method: "mollie", idempotency_key: data.idempotency_key }).select(ORDER_COLUMNS).single();
        if (error || !row) {
          console.error("[checkout] order insert failed", error?.message);
          return fail("Je bestelling kon niet worden opgeslagen. Er is niets afgeschreven. Probeer het opnieuw of neem contact met ons op.");
        }
        order = row as OrderRow;
      }

      const payment = await createPaymentFor(
        apiKey,
        { ...order, total: Number(order.total), discount_amount: Number(order.discount_amount), items: priced.items },
        data.origin,
        existing?.mollie_payment_id ?? "first",
      );
      if (!payment) {
        // Keep the order out of the open list; the same attempt (same key) reuses it on retry.
        await orders.from("orders").update({ status: "cancelled", payment_status: "failed" }).eq("id", order.id);
        return fail(GENERIC);
      }
      const { error: linkErr } = await orders.from("orders").update({ mollie_payment_id: payment.id, payment_status: payment.status }).eq("id", order.id).eq("status", "pending").is("paid_at", null);
      if (linkErr) console.error("[checkout] could not store payment id (webhook finds the order via metadata)", linkErr.message);

      const checkoutUrl = payment._links?.checkout?.href;
      if (!checkoutUrl) return fail(GENERIC);
      return { ok: true, order_number: order.order_number, access_token: order.access_token, checkout_url: checkoutUrl };
    } catch (e) {
      console.error("[checkout] unexpected", e);
      return fail(GENERIC);
    }
  });

const StatusSchema = z.object({
  order_number: z.string().min(1).max(50),
  token: z.string().uuid(),
  /** Also ask Mollie directly, so the page does not depend on a delayed webhook. */
  live: z.boolean().optional(),
});

export type OrderPageState = "paid" | "authorized" | "failed" | "pending" | "manual" | "processing";

export const getOrderPaymentStatus = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => StatusSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const orders = supabaseAdmin as unknown as { from: (t: string) => any };
      const load = async () => {
        const { data: row, error } = await orders.from("orders").select(ORDER_COLUMNS).eq("order_number", data.order_number).eq("access_token", data.token).maybeSingle();
        if (error) throw new Error(error.message);
        return (row as OrderRow | null) ?? null;
      };
      let row = await load();
      if (!row) return { ok: true as const, order: null };

      const apiKey = process.env["MOLLIE_API_KEY"];
      if (data.live && apiKey && row.mollie_payment_id && !isOrderPaid(row)) {
        try {
          const { syncMolliePayment } = await import("./payment-sync.server");
          const r = await syncMolliePayment(supabaseAdmin, apiKey, row.mollie_payment_id);
          if (r.kind === "updated") row = (await load()) ?? row;
        } catch (e) {
          console.error("[status] live check failed", e);
        }
      }

      const manual = !row.mollie_payment_id && (isManualMethod(row.payment_method) || !row.payment_status);
      const state: OrderPageState = isOrderPaid(row) ? "paid"
        : row.status === "authorized" ? "authorized"
        : row.status === "cancelled" ? "failed"
        : row.status === "processing" || row.status === "shipped" ? "processing"
        : manual ? "manual"
        : "pending";

      let bank: { iban: string; name: string | null } | null = null;
      if (state === "manual" && row.payment_method === "banktransfer") {
        const { loadCompany } = await import("./order-mail.server");
        const company = await loadCompany(supabaseAdmin);
        if (company.iban) bank = { iban: company.iban, name: company.iban_name ?? null };
      }

      // Only tell the customer a confirmation was sent when it really left.
      let mailSent = false;
      {
        const { data: queued } = await orders.from("email_send_log").select("message_id")
          .eq("template_name", "order-confirmation")
          .contains("metadata", { order_id: row.id }).order("created_at", { ascending: false }).limit(30);
        const messageIds = (queued ?? []).map((entry: { message_id: string }) => entry.message_id);
        if (messageIds.length) {
          const { data: sent } = await orders.from("email_send_log").select("id")
            .in("message_id", messageIds).eq("status", "sent").limit(1);
          mailSent = Array.isArray(sent) && sent.length > 0;
        }
      }

      return {
        ok: true as const,
        order: {
          mail_sent: mailSent,
          order_number: row.order_number,
          state,
          payment_method: row.payment_method ?? null,
          total: Number(row.total),
          subtotal: Number(row.subtotal),
          discount_code: row.discount_code ?? null,
          discount_amount: Number(row.discount_amount ?? 0),
          customer_email: row.customer_email,
          customer_name: row.customer_name,
          items: (Array.isArray(row.items) ? row.items : []) as Array<{ slug?: string; name: string; brand?: string; qty?: number; quantity?: number; price: number; options?: { colorLabel?: string; withPlate?: boolean } | null }>,
          created_at: row.created_at,
          bank,
        },
      };
    } catch (e) {
      console.error("[status] unexpected", e);
      return { ok: false as const, order: null };
    }
  });

const ResumeSchema = z.object({
  order_number: z.string().min(1).max(50),
  token: z.string().uuid(),
  origin: z.string().url().max(200),
});
const RESUME_FAIL = "De betaling opnieuw starten is niet gelukt. Er is niets afgeschreven. Probeer het over een minuut opnieuw of neem contact met ons op.";

export const resumeOrderPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ResumeSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; checkout_url: string } | Fail> => {
    try {
      const apiKey = process.env["MOLLIE_API_KEY"];
      if (!apiKey) { console.error("[resume] MOLLIE_API_KEY not configured"); return fail(RESUME_FAIL); }
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { overLimit, currentIp, LIMITS } = await import("./rate-limit.server");
      if (await overLimit(supabaseAdmin, "resume", currentIp(), LIMITS.resume.max, LIMITS.resume.window)) {
        return fail("Te veel pogingen in korte tijd. Er is niets afgeschreven. Wacht tien minuten of neem contact met ons op.");
      }
      const { getMolliePayment, createPaymentFor, cancelPaymentIfOpen } = await import("./mollie.server");
      const orders = supabaseAdmin as unknown as { from: (t: string) => any };

      const { data: found, error } = await orders.from("orders").select(ORDER_COLUMNS).eq("order_number", data.order_number).eq("access_token", data.token).maybeSingle();
      if (error) { console.error("[resume] lookup failed", error.message); return fail(RESUME_FAIL); }
      const row = (found as OrderRow | null) ?? null;
      if (!row) return fail("We kunnen deze bestelling niet vinden. Gebruik de link uit je e-mail of neem contact met ons op.");
      if (isOrderPaid(row) || row.status === "authorized") return fail("Deze bestelling is al betaald. Je hoeft niets meer te doen.", "paid");

      // Re-price from the stored items with today's server prices, unless the shop set the prices by hand.
      type Stored = { slug?: string; name: string; brand?: string; qty?: number; quantity?: number; price: number; price_locked?: boolean; options?: { withPlate?: boolean } | null };
      const stored = (Array.isArray(row.items) ? row.items : []) as Stored[];
      let items: Stored[] = stored;
      let subtotal = Number(row.subtotal);
      let total = Number(row.total);
      let discountAmount = Number(row.discount_amount ?? 0);
      const repriceable = stored.length > 0 && stored.every((it) => typeof it.slug === "string" && it.slug && !it.price_locked && Number(it.qty ?? it.quantity) >= 1);
      if (repriceable) {
        const { buildPricedLines } = await import("./pricing.server");
        const { evaluateDiscount } = await import("./discount.server");
        try {
          const inputs = stored.flatMap((it) => typeof it.slug === "string" && it.slug
            ? [{ slug: it.slug, qty: Number(it.qty ?? it.quantity), options: it.options ?? null }] : []);
          const priced = await buildPricedLines(supabaseAdmin, inputs);
          if (row.discount_code) {
            const res = await evaluateDiscount(supabaseAdmin, row.discount_code, priced.discountLines, row.customer_email);
            // A code that has ended since the order was placed keeps the discount the customer was promised.
            discountAmount = res.ok ? res.amount : Math.min(discountAmount, priced.subtotal);
          }
          items = priced.validatedItems as Stored[];
          subtotal = priced.subtotal;
          total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
        } catch (e) {
          console.error("[resume] repricing failed", e);
          return fail("Een product uit deze bestelling is niet meer beschikbaar. Neem contact met ons op, dan lossen we het direct op.");
        }
      }
      if (total <= 0) return fail("Voor deze bestelling hoeft niets online betaald te worden. Neem contact met ons op als dit niet klopt.");
      const priceChanged = Math.round(total * 100) !== Math.round(Number(row.total) * 100);

      // Never two open payments for one order: reuse the open one, or cancel it before creating a new one.
      if (row.mollie_payment_id) {
        const info = await getMolliePayment(apiKey, row.mollie_payment_id);
        if (info.ok) {
          const p = info.payment;
          if (p.status === "paid" || p.status === "authorized") {
            const { syncMolliePayment } = await import("./payment-sync.server");
            await syncMolliePayment(supabaseAdmin, apiKey, p.id);
            return fail("Deze bestelling is al betaald. Je hoeft niets meer te doen.", "paid");
          }
          const href = p._links?.checkout?.href;
          if (p.status === "open" && href && !priceChanged) return { ok: true, checkout_url: href };
          if (p.status === "open" || p.status === "pending") {
            const cancelled = await cancelPaymentIfOpen(apiKey, p);
            if (!cancelled) return fail("Je eerdere betaling is nog actief. Wacht tot deze is afgerond of verlopen, of neem contact met ons op. We starten geen tweede betaling.");
          }
        } else if (info.status !== 404 && info.status !== 410) {
          return fail(RESUME_FAIL);
        }
      }

      const payment = await createPaymentFor(apiKey, { ...row, total, discount_amount: discountAmount, items }, data.origin, row.mollie_payment_id ?? "first");
      if (!payment) return fail(RESUME_FAIL);

      const { error: updErr } = await orders.from("orders")
        .update({ mollie_payment_id: payment.id, payment_status: payment.status, status: "pending", items, subtotal, total, discount_amount: discountAmount })
        .eq("id", row.id).eq("status", row.status).is("paid_at", null);
      if (updErr) console.error("[resume] could not store payment id (webhook finds the order via metadata)", updErr.message);

      const checkoutUrl = payment._links?.checkout?.href;
      return checkoutUrl ? { ok: true, checkout_url: checkoutUrl } : fail(RESUME_FAIL);
    } catch (e) {
      console.error("[resume] unexpected", e);
      return fail(RESUME_FAIL);
    }
  });
