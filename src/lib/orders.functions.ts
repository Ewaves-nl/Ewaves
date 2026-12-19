import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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
  // Orders paid outside Mollie; online methods go through createMolliePayment.
  payment_method: z.enum(["banktransfer", "afspraak"]),
  items: z.array(ItemInputSchema).min(1).max(100),
  notes: z.string().max(2000).optional().nullable(),
  discount_code: z.string().trim().max(60).optional().nullable(),
  idempotency_key: z.string().trim().min(8).max(80),
});

type Result =
  | { ok: true; order_number: string; access_token: string; total: number; payment_method: string; discount: { code: string; amount: number } | null }
  | { ok: false; kind: "discount" | "error"; message: string };

const GENERIC = "Je bestelling kon niet worden geplaatst. Probeer het opnieuw of neem contact met ons op.";

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => PlaceOrderSchema.parse(data))
  .handler(async ({ data }): Promise<Result> => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { overLimit, currentIp, LIMITS } = await import("./rate-limit.server");
      if (await overLimit(supabaseAdmin, "order", currentIp(), LIMITS.order.max, LIMITS.order.window)) {
        return { ok: false, kind: "error", message: "Te veel bestelpogingen in korte tijd. Wacht tien minuten of neem contact met ons op." };
      }
      const { priceCart, discountFields } = await import("./order-create.server");
      const { sendOrderMails } = await import("./order-mail.server");
      const orders = supabaseAdmin as unknown as { from: (t: string) => any };
      const COLS = "id, order_number, access_token, total, payment_method, discount_code, discount_amount";
      const done = (o: { order_number: string; access_token: string; total: number; payment_method: string; discount_code: string | null; discount_amount: number }): Result => ({
        ok: true,
        order_number: o.order_number,
        access_token: o.access_token,
        total: Number(o.total),
        payment_method: o.payment_method,
        discount: o.discount_code && Number(o.discount_amount) > 0 ? { code: o.discount_code, amount: Number(o.discount_amount) } : null,
      });

      // Idempotency: the same checkout attempt returns the order it already created.
      const { data: existing, error: lookupErr } = await orders.from("orders").select(COLS).eq("idempotency_key", data.idempotency_key).maybeSingle();
      if (lookupErr) { console.error("[order] idempotency lookup failed", lookupErr.message); return { ok: false, kind: "error", message: GENERIC }; }
      if (existing) {
        await sendOrderMails(supabaseAdmin, existing.id, "manual");
        return done(existing);
      }

      const priced = await priceCart(supabaseAdmin, data.items, data.discount_code, data.customer.email);
      if (!priced.ok) return priced;

      const { data: inserted, error: insErr } = await orders.from("orders")
        .insert({
          customer_name: data.customer.name,
          customer_email: data.customer.email,
          customer_phone: data.customer.phone,
          billing_address: data.billing.address,
          billing_postal_code: data.billing.postal,
          billing_city: data.billing.city,
          billing_country: data.billing.country,
          payment_method: data.payment_method,
          items: priced.items,
          subtotal: priced.subtotal,
          total: priced.total,
          ...discountFields(priced.discount),
          notes: data.notes || null,
          idempotency_key: data.idempotency_key,
        })
        .select(COLS)
        .single();
      if (insErr || !inserted) {
        // Two identical requests at the same moment: the other one created the order.
        if (insErr?.code === "23505") {
          const again = await orders.from("orders").select(COLS).eq("idempotency_key", data.idempotency_key).maybeSingle();
          if (again.data) return done(again.data);
        }
        console.error("[order] insert failed", insErr?.message);
        return { ok: false, kind: "error", message: GENERIC };
      }

      await sendOrderMails(supabaseAdmin, inserted.id, "manual");
      return done(inserted);
    } catch (e) {
      console.error("[order] unexpected", e);
      return { ok: false, kind: "error", message: GENERIC };
    }
  });
