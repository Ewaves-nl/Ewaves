import { products as staticProducts } from "./products";
import { scopeForProduct, round2, type DiscountLine } from "./discount-calc";
import { RESERVATION_DEPOSIT, reservedFullPrice } from "./reservation";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];
export const PLATE_FEE = 149.99;

export type PricedItem = { slug: string; name: string; brand: string; qty: number; price: number; options: unknown };

/** Rebuilds the cart from trusted server-side prices. */
export async function buildPricedLines(
  admin: Admin,
  items: Array<{ slug: string; qty: number; options?: { withPlate?: boolean; reservation?: boolean } | null }>,
) {
  const slugs = Array.from(new Set(items.map((i) => i.slug)));
  const { data: dbProducts, error } = await admin
    .from("products")
    .select("slug, name, brand, price, is_visible, product_type, is_occasion")
    .in("slug", slugs);
  if (error) throw new Error("Kon producten niet verifiëren.");
  const map = new Map<string, { name: string; brand: string; price: number; scope: DiscountLine["scope"] }>();
  for (const p of dbProducts ?? []) {
    if (p.is_visible) map.set(p.slug, { name: p.name, brand: p.brand, price: Number(p.price), scope: scopeForProduct(p.product_type, p.is_occasion) });
  }
  for (const p of staticProducts) {
    if (!map.has(p.slug)) map.set(p.slug, { name: p.name, brand: String(p.brand), price: p.price, scope: scopeForProduct(p.productType, p.isOccasion) });
  }
  const validatedItems: PricedItem[] = [];
  const discountLines: DiscountLine[] = [];
  let subtotal = 0;
  for (const item of items) {
    const p = map.get(item.slug);
    if (!p) throw new Error(`Onbekend product: ${item.slug}`);
    if (item.options?.reservation === true) {
      // Deposit line: one motorcycle, fixed amount, no discount; the full price travels along for the shop and the mails.
      if (p.scope !== "e-crosser" && p.scope !== "occasion") throw new Error(`Reserveren kan alleen voor motoren: ${item.slug}`);
      const full = reservedFullPrice(p.price, item.options.withPlate === true, PLATE_FEE);
      subtotal += RESERVATION_DEPOSIT;
      validatedItems.push({
        slug: item.slug, name: `Aanbetaling reservering ${p.name}`, brand: p.brand, qty: 1, price: RESERVATION_DEPOSIT,
        options: { ...item.options, reservation: true, full_price: full, remaining: round2(full - RESERVATION_DEPOSIT) },
      });
      continue;
    }
    const unit = round2(p.price + (item.options?.withPlate === true ? PLATE_FEE : 0));
    const lineTotal = round2(unit * item.qty);
    subtotal += lineTotal;
    validatedItems.push({ slug: item.slug, name: p.name, brand: p.brand, qty: item.qty, price: unit, options: item.options ?? null });
    discountLines.push({ scope: p.scope, lineTotal });
  }
  return { validatedItems, discountLines, subtotal: round2(subtotal) };
}
