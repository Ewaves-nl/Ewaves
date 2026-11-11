import { computeDiscount, scopeForProduct, type DiscountLine, type DiscountResult, type DiscountCodeRow } from "./discount-calc";
import { products as staticProducts } from "./products";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

export function normalizeCode(code: string) {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

/** Look up product scopes for slugs (trusted, server-side). */
export async function scopesForSlugs(admin: Admin, slugs: string[]) {
  const map = new Map<string, ReturnType<typeof scopeForProduct>>();
  if (slugs.length) {
    const { data } = await admin.from("products").select("slug, product_type, is_occasion").in("slug", slugs);
    for (const p of data ?? []) map.set(p.slug, scopeForProduct(p.product_type, p.is_occasion));
  }
  for (const p of staticProducts) if (!map.has(p.slug)) map.set(p.slug, scopeForProduct(p.productType, p.isOccasion));
  return map;
}

export async function evaluateDiscount(
  admin: Admin,
  rawCode: string,
  lines: DiscountLine[],
  email?: string | null,
): Promise<DiscountResult> {
  const code = normalizeCode(rawCode);
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return { ok: false, error: "Deze kortingscode bestaat niet" };
  const { data } = await admin.from("discount_codes").select("*").ilike("code", code).maybeSingle();
  const row = data as unknown as DiscountCodeRow | null;
  let customerUses = 0;
  if (row?.max_uses_per_customer != null && email) {
    const { count } = await admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .ilike("discount_code", code)
      .ilike("customer_email", email.trim())
      .eq("discount_counted", true);
    customerUses = count ?? 0;
  }
  return computeDiscount(row ? { ...row, discount_value: Number(row.discount_value), minimum_order: Number(row.minimum_order) } : null, lines, { customerUses });
}

/** Simple guessing protection: max 15 failed attempts per IP per 10 minutes. */
export async function rateLimited(admin: Admin, key: string) {
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await admin.from("discount_attempts").select("id", { count: "exact", head: true }).eq("key", key).gte("created_at", since);
  return (count ?? 0) >= 15;
}
export async function recordFailedAttempt(admin: Admin, key: string) {
  await admin.from("discount_attempts").insert({ key });
}
