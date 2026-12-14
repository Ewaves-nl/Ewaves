/**
 * Data problems on a product that make the shop look careless (shown in the admin).
 * Only flags what is certainly wrong or missing; it never changes the data.
 */
export type CheckableProduct = {
  name: string;
  price?: number | null;
  old_price?: number | null;
  image_url?: string | null;
  gallery?: unknown;
  power?: string | null;
  battery?: string | null;
  top_speed?: string | null;
  short_description?: string | null;
  product_type?: string | null;
  is_visible?: boolean | null;
};

const BIKE = new Set(["e-crosser", "occasion"]);

export function productIssues(p: CheckableProduct): string[] {
  const out: string[] = [];
  const fields: Array<[string, string | null | undefined]> = [["Vermogen", p.power], ["Accu", p.battery], ["Topsnelheid", p.top_speed]];
  if (!p.price || Number(p.price) <= 0) out.push("Geen prijs");
  if (p.old_price != null && Number(p.old_price) > 0 && Number(p.old_price) <= Number(p.price ?? 0)) out.push("Van-prijs is niet hoger dan de prijs");
  if (!p.image_url && !(Array.isArray(p.gallery) && p.gallery.length)) out.push("Geen foto");
  if (BIKE.has(p.product_type ?? "")) {
    if (!p.power) out.push("Vermogen ontbreekt");
    if (!p.battery) out.push("Accu ontbreekt");
    if (!p.short_description) out.push("Korte omschrijving ontbreekt");
  }
  for (const [label, v] of fields) {
    if (!v) continue;
    const kw = v.match(/(\d{1,3}(?:\.\d{3})+|\d{4,})\s*kw\b/i);
    if (kw) out.push(`${label}: "${v}" lijkt watt in plaats van kW`);
    if (/\+\s*-|\+-/.test(v)) out.push(`${label}: "${v}" gebruikt "+-" (schrijf ± of "ca.")`);
    if (new RegExp(`^${label}\\s*:`, "i").test(v.trim())) out.push(`${label}: label staat dubbel in de waarde`);
    if (/\bmph\b/i.test(v)) out.push(`${label}: in mph (gebruik km/u)`);
  }
  return out;
}
