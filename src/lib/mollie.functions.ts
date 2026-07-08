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
});

export const createMolliePayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CreatePaymentSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.MOLLIE_API_KEY;
    if (!apiKey) throw new Error("Mollie is niet geconfigureerd.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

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

    // Insert order first so we have an order_number for the description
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
      } as never)
      .select("id, order_number")
      .single();
    if (insErr || !inserted) throw new Error("Bestelling kon niet worden opgeslagen.");

    const orderNumber = (inserted as { order_number: string }).order_number;
    const orderId = (inserted as { id: string }).id;

    const origin = data.origin.replace(/\/+$/, "");
    const redirectUrl = `${origin}/betaling/${encodeURIComponent(orderNumber)}`;
    const webhookUrl = `${origin}/api/public/mollie-webhook`;

    const molliePayload = {
      amount: { currency: "EUR", value: amountToPay.toFixed(2) },
      description: `EWaves bestelling ${orderNumber}`,
      redirectUrl,
      webhookUrl,
      metadata: { order_number: orderNumber, order_id: orderId },
    };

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
    const mollie = (await mollieRes.json()) as {
      id: string;
      status: string;
      _links?: { checkout?: { href?: string } };
    };
    const checkoutUrl = mollie._links?.checkout?.href;
    if (!checkoutUrl) throw new Error("Mollie gaf geen checkout-URL terug.");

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
