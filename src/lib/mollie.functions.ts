import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { products as staticProducts } from "./products";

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
  amount_to_pay: z.number().positive().max(1000000),
  idempotency_key: z.string().trim().min(8).max(80).optional(),
});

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
    let reuseOrder: { id: string; order_number: string } | null = null;
    if (data.idempotency_key) {
      const { data: existing } = await supabaseAdmin
        .from("orders")
        .select("id, order_number, mollie_payment_id, status, payment_status")
        .eq("idempotency_key", data.idempotency_key)
        .maybeSingle();
      if (existing) {
        const row = existing as unknown as {
          id: string;
          order_number: string;
          mollie_payment_id: string | null;
          status: string;
          payment_status: string | null;
        };
        if (row.mollie_payment_id) {
          const info = await fetchMollieCheckoutUrl(apiKey, row.mollie_payment_id);
          if (info?.checkoutUrl) {
            return { order_number: row.order_number, checkout_url: info.checkoutUrl };
          }
        }
        // Order row exists but no usable checkout URL — reuse it for a fresh payment.
        reuseOrder = { id: row.id, order_number: row.order_number };
      }
    }



    // Rebuild validated items using trusted server-side prices (same as placeOrder)
    const slugs = Array.from(new Set(data.items.map((i) => i.slug)));
    const { data: dbProducts, error: prodErr } = await supabaseAdmin
      .from("products")
      .select("slug, name, brand, price, is_visible")
      .in("slug", slugs);
    if (prodErr) throw new Error("Kon producten niet verifiëren.");

    const productMap = new Map<string, { name: string; brand: string; price: number }>();
    for (const p of dbProducts ?? []) {
      if (p.is_visible) {
        productMap.set(p.slug, { name: p.name, brand: p.brand, price: Number(p.price) });
      }
    }
    for (const p of staticProducts) {
      if (!productMap.has(p.slug)) {
        productMap.set(p.slug, { name: p.name, brand: String(p.brand), price: p.price });
      }
    }

    const validatedItems: Array<{
      slug: string;
      name: string;
      brand: string;
      qty: number;
      price: number;
      options: unknown;
    }> = [];
    const PLATE_FEE = 149.99;
    let subtotal = 0;
    for (const item of data.items) {
      const p = productMap.get(item.slug);
      if (!p) throw new Error(`Onbekend product: ${item.slug}`);
      const withPlate = item.options?.withPlate === true;
      const unit = p.price + (withPlate ? PLATE_FEE : 0);
      subtotal += unit * item.qty;
      validatedItems.push({
        slug: item.slug,
        name: p.name,
        brand: p.brand,
        qty: item.qty,
        price: unit,
        options: item.options ?? null,
      });
    }
    const total = subtotal;

    // Sanity check the amount the client wants to charge now (deposit or full)
    const amountToPay = Math.round(data.amount_to_pay * 100) / 100;
    if (amountToPay <= 0 || amountToPay > total + 0.01) {
      throw new Error("Ongeldig betaalbedrag.");
    }

    // Insert order first (or reuse one from a previous idempotent attempt).
    let orderNumber: string;
    let orderId: string;
    if (reuseOrder) {
      orderNumber = reuseOrder.order_number;
      orderId = reuseOrder.id;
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
          notes: data.notes || null,
          status: "pending",
          payment_status: "open",
          idempotency_key: data.idempotency_key ?? null,
        } as never)
        .select("id, order_number")
        .single();
      if (insErr || !inserted) throw new Error("Bestelling kon niet worden opgeslagen.");
      orderNumber = (inserted as { order_number: string }).order_number;
      orderId = (inserted as { id: string }).id;
    }


    const origin = data.origin.replace(/\/+$/, "");
    const redirectUrl = `${origin}/betaling/${encodeURIComponent(orderNumber)}`;
    const webhookUrl = `${origin}/api/public/mollie-webhook`;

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

    const billingAddress = {
      givenName,
      familyName,
      email: data.customer.email,
      phone: data.customer.phone,
      streetAndNumber: data.billing.address,
      postalCode: data.billing.postal,
      city: data.billing.city,
      country: countryCode,
    };

    const molliePayload: Record<string, unknown> = {
      amount: { currency: "EUR", value: amountToPay.toFixed(2) },
      description: `EWaves bestelling ${orderNumber}`,
      redirectUrl,
      webhookUrl,
      locale: countryCode === "BE" ? "nl_BE" : countryCode === "DE" ? "de_DE" : countryCode === "FR" ? "fr_FR" : "nl_NL",
      billingAddress,
      metadata: { order_number: orderNumber, order_id: orderId },
    };
    if (lines) molliePayload.lines = lines;


    let mollie: { id: string; status: string; _links?: { checkout?: { href?: string } } };
    try {
      const mollieRes = await fetch("https://api.mollie.com/v2/payments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(molliePayload),
      });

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

    return { order_number: orderNumber, checkout_url: checkoutUrl };
  });

const StatusSchema = z.object({ order_number: z.string().min(1).max(50) });

export const getOrderPaymentStatus = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => StatusSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("order_number, status, total, customer_email")
      .eq("order_number", data.order_number)
      .maybeSingle();
    if (error) throw new Error("Kon bestelling niet ophalen.");
    if (!order) return null;
    const row = order as unknown as {
      order_number: string;
      status: string;
      total: number;
      customer_email: string;
      payment_status?: string | null;
    };
    return {
      order_number: row.order_number,
      status: row.status,
      payment_status: row.payment_status ?? null,
      total: Number(row.total),
      customer_email: row.customer_email,
    };
  });
