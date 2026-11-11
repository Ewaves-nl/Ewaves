import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

const PlaceOrderSchema = z.object({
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
  payment_method: z.enum([
    "ideal",
    "creditcard",
    "banktransfer",
    "paypal",
    "klarna",
    "bancontact",
  ]),
  items: z.array(ItemInputSchema).min(1).max(100),
  notes: z.string().max(2000).optional().nullable(),
  discount_code: z.string().trim().max(60).optional().nullable(),
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => PlaceOrderSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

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
    const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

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
        payment_method: data.payment_method,
        items: validatedItems as unknown as never,
        subtotal,
        total,
        discount_code: discount?.code ?? null,
        discount_type: discount?.type ?? null,
        discount_value: discount?.value ?? null,
        discount_amount: discountAmount,
        notes: data.notes || null,
      })
      .select("order_number")
      .single();
    if (insErr || !inserted) throw new Error("Bestelling kon niet worden opgeslagen.");

    return { order_number: inserted.order_number };
  });
