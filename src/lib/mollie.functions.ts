import { normalizePhone, normalizePostal } from "./contact-format";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { balanceLines } from "./klarna";

const OptionsSchema = z
  .object({
    colorId: z.string().max(80).optional(),
    colorLabel: z.string().max(120).optional(),
    withPlate: z.boolean().optional(),
    fulfillment: z.enum(["deliver", "pickup"]).optional(),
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
  amount_to_pay: z.number().positive().max(1000000).optional(),
  idempotency_key: z.string().trim().min(8).max(80).optional(),
  discount_code: z.string().trim().max(60).optional().nullable(),
});


const PROD_ORIGIN = "https://ewaves.nl";
function safeOrigin(input: string): string {
  try {
    const u = new URL(input);
    const h = u.hostname.toLowerCase();
    const ok =
      u.protocol === "https:" &&
      (h === "ewaves.nl" || h === "www.ewaves.nl" || h.endsWith(".lovable.app"));
    return ok ? u.origin : PROD_ORIGIN;
  } catch {
    return PROD_ORIGIN;
  }
}
// Payment notifications always go to the live store (same database as previews).
const WEBHOOK_URL = `${PROD_ORIGIN}/api/public/mollie-webhook`;

async function fetchMollieCheckoutUrl(apiKey: string, paymentId: string) {
  try {
    const res = await fetch(`https://api.mollie.com/v2/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return null;
    const p = (await res.json()) as { status?: string; _links?: { checkout?: { href?: string } } };
    return { status: p.status ?? null, checkoutUrl: p._links?.checkout?.href ?? null };
  } catch {
    return null;
  }
}

export const createMolliePayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CreatePaymentSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.MOLLIE_API_KEY;
    if (!apiKey) throw new Error("Mollie is niet geconfigureerd.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Idempotency: if this exact checkout attempt was already processed,
    // return the existing order + a working checkout URL instead of creating
    // a second order.
    let reuseOrder: { id: string; order_number: string; access_token: string } | null = null;
    if (data.idempotency_key) {
      const { data: existing } = await supabaseAdmin
        .from("orders")
        .select("id, order_number, access_token, mollie_payment_id, status, payment_status")
        .eq("idempotency_key", data.idempotency_key)
        .maybeSingle();
      if (existing) {
        const row = existing as unknown as {
          id: string;
          order_number: string;
          access_token: string;
          mollie_payment_id: string | null;
          status: string;
          payment_status: string | null;
        };
        if (row.mollie_payment_id) {
          const info = await fetchMollieCheckoutUrl(apiKey, row.mollie_payment_id);
          if (info?.checkoutUrl) {
            return { order_number: row.order_number, access_token: row.access_token, checkout_url: info.checkoutUrl };
          }
        }
        // Order row exists but no usable checkout URL — reuse it for a fresh payment.
        reuseOrder = { id: row.id, order_number: row.order_number, access_token: row.access_token };
      }
    }



    // Rebuild the cart from trusted server-side prices and re-check the discount code.
    const { buildPricedLines } = await import("./pricing.server");
    const { evaluateDiscount } = await import("./discount.server");
    const { validatedItems, discountLines, subtotal } = await buildPricedLines(supabaseAdmin, data.items);
    let discount: { code: string; type: string; value: number; amount: number } | null = null;
    if (data.discount_code) {
      const res = await evaluateDiscount(supabaseAdmin, data.discount_code, discountLines, data.customer.email);
      if (!res.ok) throw new Error(`KORTING:${res.error}`);
      discount = { code: res.code, type: res.type, value: res.value, amount: res.amount };
    }
    const discountAmount = discount?.amount ?? 0;
    const shippingCost = 0;
    const total = Math.max(0, Math.round((subtotal - discountAmount + shippingCost) * 100) / 100);
    const discountFields = {
      discount_code: discount?.code ?? null,
      discount_type: discount?.type ?? null,
      discount_value: discount?.value ?? null,
      discount_amount: discountAmount,
      shipping_cost: shippingCost,
    };

    // Always charge the full server-calculated total; client amounts are ignored.
    const amountToPay = Math.round(total * 100) / 100;
    if (amountToPay <= 0) throw new Error("KORTING:Het totaal na korting is € 0,00 — online betalen is dan niet mogelijk. Kies een andere betaalmethode.");

    // Insert order first (or reuse one from a previous idempotent attempt).
    let orderNumber: string;
    let orderId: string;
    let accessToken: string;
    if (reuseOrder) {
      orderNumber = reuseOrder.order_number;
      accessToken = reuseOrder.access_token;
      orderId = reuseOrder.id;
      await supabaseAdmin
        .from("orders")
        .update({ items: validatedItems as unknown as never, subtotal, total, ...discountFields } as never)
        .eq("id", orderId);
    } else {
      const { data: inserted, error: insErr } = await supabaseAdmin
        .from("orders")
        .insert({
          customer_name: data.customer.name,
          customer_email: data.customer.email,
          customer_phone: data.customer.phone,
          billing_address: data.billing.address,
          billing_postal_code: data.billing.postal,
          billing_city: data.billing.city,
          billing_country: data.billing.country,
          payment_method: "mollie",
          items: validatedItems as unknown as never,
          subtotal,
          total,
          ...discountFields,
          notes: data.notes || null,
          status: "pending",
          payment_status: "open",
          idempotency_key: data.idempotency_key ?? null,
        } as never)
        .select("id, order_number, access_token")
        .single();
      if (insErr || !inserted) throw new Error("Bestelling kon niet worden opgeslagen.");
      orderNumber = (inserted as { order_number: string }).order_number;
      orderId = (inserted as { id: string }).id;
      accessToken = (inserted as { access_token: string }).access_token;
    }


    const origin = safeOrigin(data.origin);
    const redirectUrl = `${origin}/betaling/${encodeURIComponent(orderNumber)}?t=${encodeURIComponent(accessToken)}`;
    const webhookUrl = WEBHOOK_URL;

    // Build Klarna-compatible line items (VAT-inclusive prices, 21% NL).
    // Sum of line totals must equal the payment amount, so we only include
    // lines when charging the full total (no partial deposits).
    const chargingFull = Math.abs(amountToPay - total) < 0.01;
    const VAT_RATE = 21;
    const nameParts = data.customer.name.trim().split(/\s+/);
    const givenName = nameParts[0] || data.customer.name.trim();
    const familyName = nameParts.slice(1).join(" ") || givenName;
    const countryCode =
      /belg/i.test(data.billing.country) ? "BE" :
      /german|duits/i.test(data.billing.country) ? "DE" :
      /france|frank/i.test(data.billing.country) ? "FR" :
      "NL";

    const lines = chargingFull
      ? validatedItems.map((it) => {
          const totalAmount = Math.round(it.price * it.qty * 100) / 100;
          const vatAmount = Math.round((totalAmount * VAT_RATE * 100) / (100 + VAT_RATE)) / 100;
          const withPlate = (it.options as { withPlate?: boolean } | null)?.withPlate;
          return {
            type: "physical" as const,
            description: `${it.brand} ${it.name}${withPlate ? " (met kenteken)" : ""}`.slice(0, 250),

            quantity: it.qty,
            unitPrice: { currency: "EUR", value: it.price.toFixed(2) },
            totalAmount: { currency: "EUR", value: totalAmount.toFixed(2) },
            vatRate: VAT_RATE.toFixed(2),
            vatAmount: { currency: "EUR", value: vatAmount.toFixed(2) },
          };
        })
      : undefined;
    if (lines && discountAmount > 0) {
      const vat = Math.round((discountAmount * VAT_RATE * 100) / (100 + VAT_RATE)) / 100;
      lines.push({
        type: "discount" as never,
        description: `Kortingscode ${discount!.code}`,
        quantity: 1,
        unitPrice: { currency: "EUR", value: (-discountAmount).toFixed(2) },
        totalAmount: { currency: "EUR", value: (-discountAmount).toFixed(2) },
        vatRate: VAT_RATE.toFixed(2),
        vatAmount: { currency: "EUR", value: (-vat).toFixed(2) },
      });
    }

    const e164 = normalizePhone(data.customer.phone, countryCode);
    const billingAddress: Record<string, string> = {
      givenName,
      familyName,
      email: data.customer.email,
      streetAndNumber: data.billing.address,
      postalCode: normalizePostal(data.billing.postal, countryCode),
      city: data.billing.city,
      country: countryCode,
    };
    // Mollie rejects malformed phone numbers; only send a valid E.164 one.
    if (e164) billingAddress.phone = e164;

    const molliePayload: Record<string, unknown> = {
      amount: { currency: "EUR", value: amountToPay.toFixed(2) },
      description: `EWaves bestelling ${orderNumber}`,
      redirectUrl,
      webhookUrl,
      locale: countryCode === "BE" ? "nl_BE" : countryCode === "DE" ? "de_DE" : countryCode === "FR" ? "fr_FR" : "nl_NL",
      billingAddress,
      metadata: { order_number: orderNumber, order_id: orderId },
    };
    molliePayload.shippingAddress = { ...billingAddress };
    if (lines) molliePayload.lines = balanceLines(lines as never[], amountToPay);


    let mollie: { id: string; status: string; _links?: { checkout?: { href?: string } } };
    try {
      const post = (payload: Record<string, unknown>) =>
        fetch("https://api.mollie.com/v2/payments", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      let mollieRes = await post(molliePayload);

      // Validation error on customer details (phone, postcode, address…):
      // retry without them so the customer can always continue to Mollie,
      // which then asks for any missing info itself.
      // Validation error: first retry without the phone number (most common
      // cause) while KEEPING the order lines, so Klarna stays available.
      if (mollieRes.status === 422) {
        console.error(`Mollie 422 (attempt 1): ${await mollieRes.text()}`);
        const retry = { ...molliePayload } as Record<string, unknown>;
        const strip = (a: unknown) => { const c = { ...(a as Record<string, string>) }; delete c.phone; return c; };
        retry.billingAddress = strip(retry.billingAddress);
        retry.shippingAddress = strip(retry.shippingAddress);
        mollieRes = await post(retry);
        if (mollieRes.status === 422) {
          // Last resort so the customer can still pay; Klarna will not be offered.
          console.error(`Mollie 422 (attempt 2), falling back WITHOUT Klarna data: ${await mollieRes.text()}`);
          const fallback = { ...retry };
          delete fallback.billingAddress;
          delete fallback.shippingAddress;
          delete fallback.lines;
          mollieRes = await post(fallback);
        }
      }

      if (!mollieRes.ok) {
        const errText = await mollieRes.text();
        console.error(`Mollie create payment failed [${mollieRes.status}]: ${errText}`);
        throw new Error(`Mollie betaling aanmaken mislukt (${mollieRes.status}).`);
      }
      mollie = (await mollieRes.json()) as typeof mollie;
    } catch (e) {
      // Mark the pending order as failed so it doesn't linger as an orphan.
      await supabaseAdmin
        .from("orders")
        .update({ status: "cancelled", payment_status: "failed" } as never)
        .eq("id", orderId);
      throw e;
    }

    const checkoutUrl = mollie._links?.checkout?.href;
    if (!checkoutUrl) {
      await supabaseAdmin
        .from("orders")
        .update({ status: "cancelled", payment_status: "failed" } as never)
        .eq("id", orderId);
      throw new Error("Mollie gaf geen checkout-URL terug.");
    }

    await supabaseAdmin
      .from("orders")
      .update({
        mollie_payment_id: mollie.id,
        payment_status: mollie.status,
      } as never)
      .eq("id", orderId);

    return { order_number: orderNumber, access_token: accessToken, checkout_url: checkoutUrl };
  });

const StatusSchema = z.object({ order_number: z.string().min(1).max(50), token: z.string().uuid() });

export const getOrderPaymentStatus = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => StatusSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("order_number, status, payment_status, payment_method, total, subtotal, discount_code, discount_amount, shipping_cost, customer_email, customer_name, items, created_at")
      .eq("order_number", data.order_number)
      .eq("access_token", data.token)
      .maybeSingle();
    if (error) throw new Error("Kon bestelling niet ophalen.");
    if (!order) return null;
    const row = order as unknown as {
      order_number: string;
      status: string;
      payment_status?: string | null;
      payment_method?: string | null;
      total: number;
      subtotal: number;
      customer_email: string;
      customer_name: string;
      items: unknown;
      created_at: string;
    };
    return {
      order_number: row.order_number,
      status: row.status,
      payment_status: row.payment_status ?? null,
      payment_method: row.payment_method ?? null,
      total: Number(row.total),
      subtotal: Number(row.subtotal),
      discount_code: (row as unknown as { discount_code: string | null }).discount_code ?? null,
      discount_amount: Number((row as unknown as { discount_amount: number | null }).discount_amount ?? 0),
      shipping_cost: Number((row as unknown as { shipping_cost: number | null }).shipping_cost ?? 0),
      customer_email: row.customer_email,
      customer_name: row.customer_name,
      items: row.items as Array<{ slug: string; name: string; brand: string; qty: number; price: number; options?: { colorId?: string; colorLabel?: string; withPlate?: boolean; fulfillment?: string } | null }> | null,
      created_at: row.created_at,
    };
  });

const ResumeSchema = z.object({
  order_number: z.string().min(1).max(50),
  token: z.string().uuid(),
  origin: z.string().url().max(200),
});

export const resumeOrderPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ResumeSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.MOLLIE_API_KEY;
    if (!apiKey) throw new Error("Mollie is niet geconfigureerd.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, order_number, status, payment_status, mollie_payment_id, total, customer_name, customer_email, customer_phone, billing_address, billing_postal_code, billing_city, billing_country")
      .eq("order_number", data.order_number)
      .eq("access_token", data.token)
      .maybeSingle();
    if (error) throw new Error("Kon bestelling niet ophalen.");
    if (!order) throw new Error("Bestelling niet gevonden.");
    const row = order as unknown as {
      id: string;
      order_number: string;
      status: string;
      payment_status: string | null;
      mollie_payment_id: string | null;
      total: number;
      customer_name: string;
      customer_email: string;
      customer_phone: string;
      billing_address: string;
      billing_postal_code: string;
      billing_city: string;
      billing_country: string;
    };
    if (row.status === "paid" || row.payment_status === "paid") {
      throw new Error("Deze bestelling is al betaald.");
    }

    // If an existing Mollie payment is still open, hand back its checkout URL.
    if (row.mollie_payment_id) {
      const info = await fetchMollieCheckoutUrl(apiKey, row.mollie_payment_id);
      if (info?.checkoutUrl && (info.status === "open" || info.status === "pending")) {
        return { checkout_url: info.checkoutUrl };
      }
    }

    const origin = safeOrigin(data.origin);
    const redirectUrl = `${origin}/betaling/${encodeURIComponent(row.order_number)}?t=${encodeURIComponent(data.token)}`;
    const webhookUrl = WEBHOOK_URL;
    const countryCode =
      /belg/i.test(row.billing_country) ? "BE" :
      /german|duits/i.test(row.billing_country) ? "DE" :
      /france|frank/i.test(row.billing_country) ? "FR" : "NL";

    const molliePayload = {
      amount: { currency: "EUR", value: Number(row.total).toFixed(2) },
      description: `EWaves bestelling ${row.order_number}`,
      redirectUrl,
      webhookUrl,
      locale: countryCode === "BE" ? "nl_BE" : countryCode === "DE" ? "de_DE" : countryCode === "FR" ? "fr_FR" : "nl_NL",
      metadata: { order_number: row.order_number, order_id: row.id },
    };

    const res = await fetch("https://api.mollie.com/v2/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(molliePayload),
    });
    if (!res.ok) {
      const err = await res.text();
      console.error(`Mollie resume failed [${res.status}]: ${err}`);
      throw new Error("Betaling hervatten is niet gelukt.");
    }
    const mollie = (await res.json()) as { id: string; status: string; _links?: { checkout?: { href?: string } } };
    const checkoutUrl = mollie._links?.checkout?.href;
    if (!checkoutUrl) throw new Error("Mollie gaf geen checkout-URL terug.");

    await supabaseAdmin
      .from("orders")
      .update({
        mollie_payment_id: mollie.id,
        payment_status: mollie.status,
        status: "pending",
      } as never)
      .eq("id", row.id);

    return { checkout_url: checkoutUrl };
  });

