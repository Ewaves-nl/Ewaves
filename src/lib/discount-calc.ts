// Pure, browser-safe discount rules. The server is the only place that applies them to real orders.
export type DiscountScope = "e-crosser" | "onderdeel" | "tuning" | "occasion";
export const DISCOUNT_SCOPES: { id: DiscountScope; label: string }[] = [
  { id: "e-crosser", label: "E-crossers" },
  { id: "onderdeel", label: "Onderdelen" },
  { id: "tuning", label: "Tuning" },
  { id: "occasion", label: "Occasions" },
];

export type DiscountCodeRow = {
  code: string;
  discount_type: string;
  discount_value: number;
  is_active: boolean;
  valid_from: string | null;
  valid_until: string | null;
  minimum_order: number;
  max_uses: number | null;
  uses: number;
  max_uses_per_customer: number | null;
  applies_to: string[] | null;
};

export type DiscountLine = { scope: DiscountScope; lineTotal: number };

export type DiscountResult =
  | { ok: true; code: string; type: "percentage" | "fixed"; value: number; amount: number; label: string }
  | { ok: false; error: string };

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function scopeForProduct(productType: string | null | undefined, isOccasion?: boolean | null): DiscountScope {
  if (isOccasion || productType === "occasion") return "occasion";
  if (productType === "onderdeel") return "onderdeel";
  if (productType === "accessoire" || productType === "tuning") return "tuning";
  return "e-crosser";
}

const eur = (n: number) => `€ ${new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

export function formatDiscountValue(type: string, value: number) {
  return type === "percentage" ? `${Number(value)}%` : eur(Number(value));
}

export function computeDiscount(
  row: DiscountCodeRow | null,
  lines: DiscountLine[],
  opts: { now?: Date; customerUses?: number } = {},
): DiscountResult {
  if (!row) return { ok: false, error: "Deze kortingscode bestaat niet" };
  const now = opts.now ?? new Date();
  if (!row.is_active) return { ok: false, error: "Deze kortingscode is niet (meer) actief" };
  if (row.valid_from && now < new Date(row.valid_from)) return { ok: false, error: "Deze kortingscode is nog niet geldig" };
  if (row.valid_until && now > new Date(row.valid_until)) return { ok: false, error: "Deze kortingscode is verlopen" };
  if (row.max_uses != null && row.uses >= row.max_uses) return { ok: false, error: "Deze kortingscode is al maximaal gebruikt" };
  if (row.max_uses_per_customer != null && (opts.customerUses ?? 0) >= row.max_uses_per_customer)
    return { ok: false, error: "Deze kortingscode is al maximaal gebruikt" };

  const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
  const min = Number(row.minimum_order) || 0;
  if (min > 0 && subtotal < min) return { ok: false, error: `Minimale bestelwaarde voor deze code is ${eur(min)}` };

  const scopes = row.applies_to ?? [];
  const eligible = round2(lines.filter((l) => scopes.length === 0 || scopes.includes(l.scope)).reduce((s, l) => s + l.lineTotal, 0));
  if (eligible <= 0) return { ok: false, error: "Deze code is niet geldig voor de producten in je winkelwagen" };

  const type = row.discount_type === "fixed" ? "fixed" : "percentage";
  const value = Number(row.discount_value);
  const raw = type === "percentage" ? (eligible * Math.min(Math.max(value, 0), 100)) / 100 : Math.max(value, 0);
  const amount = round2(Math.min(raw, eligible));
  const label = type === "percentage" ? `${value}% korting` : `${eur(value)} korting`;
  return { ok: true, code: row.code.toUpperCase(), type, value, amount, label };
}
