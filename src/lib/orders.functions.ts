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
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => PlaceOrderSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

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
    // Fallback to server-side static catalog (trusted source).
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
        notes: data.notes || null,
      })
      .select("order_number")
      .single();
    if (insErr || !inserted) throw new Error("Bestelling kon niet worden opgeslagen.");

    return { order_number: inserted.order_number };
  });
