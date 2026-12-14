import { buildPricedLines, type PricedItem } from "./pricing.server";
import { evaluateDiscount } from "./discount.server";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];
type CartInput = Array<{ slug: string; qty: number; options?: { withPlate?: boolean; reservation?: boolean } | null }>;

export type PricedCart =
  | { ok: true; items: PricedItem[]; subtotal: number; total: number; discount: { code: string; type: string; value: number; amount: number } | null }
  | { ok: false; kind: "discount" | "error"; message: string };

/** Server-side price of a cart plus discount code; failures come back as a Dutch customer message. */
export async function priceCart(admin: Admin, items: CartInput, discountCode: string | null | undefined, email: string): Promise<PricedCart> {
  let priced: Awaited<ReturnType<typeof buildPricedLines>>;
  try {
    priced = await buildPricedLines(admin, items);
  } catch (e) {
    console.error("[order] pricing failed", e);
    return { ok: false, kind: "error", message: "Een product in je winkelwagen is niet meer beschikbaar. Ga terug naar je winkelwagen en controleer je bestelling." };
  }
  let discount: { code: string; type: string; value: number; amount: number } | null = null;
  if (discountCode) {
    const res = await evaluateDiscount(admin, discountCode, priced.discountLines, email);
    if (!res.ok) return { ok: false, kind: "discount", message: res.error };
    discount = { code: res.code, type: res.type, value: res.value, amount: res.amount };
  }
  const total = Math.max(0, Math.round((priced.subtotal - (discount?.amount ?? 0)) * 100) / 100);
  return { ok: true, items: priced.validatedItems, subtotal: priced.subtotal, total, discount };
}

export function discountFields(discount: { code: string; type: string; value: number; amount: number } | null) {
  return {
    discount_code: discount?.code ?? null,
    discount_type: discount?.type ?? null,
    discount_value: discount?.value ?? null,
    discount_amount: discount?.amount ?? 0,
  };
}
