import type { Product } from "./products";
import { getRegistration, registrationLabel } from "./registration";
import { formatPrice } from "./products";

/**
 * Tidy display of the free-text spec fields an admin types on a product (power, top speed, range,
 * weight, battery), so comparison tables and copy show one consistent notation of the same data.
 * Numbers are never changed, only their unit and notation.
 */

const nl = (n: number) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 }).format(n);

/** "10.000W" → 10000, "13.4" → 13.4, "15,8" → 15.8 (a dot or comma followed by exactly three digits is a thousands separator). */
function parseNumber(raw: string): number {
  if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) return Number(raw.replace(/[.,]/g, ""));
  return Number(raw.replace(",", "."));
}

/** "10.000W" → "10 kW", "13.4KW" → "13,4 kW", "18.000 W (21.000 W Turbo)" → "18 kW (21 kW turbo)". */
export function formatPower(raw?: string | null): string | undefined {
  if (!raw?.trim()) return undefined;
  return raw
    .replace(/(\d[\d.,]*)\s*(kw|w)\b/gi, (_, num: string, unit: string) => {
      const n = parseNumber(num);
      if (!Number.isFinite(n)) return `${num} ${unit}`;
      const kw = unit.toLowerCase() === "w" ? n / 1000 : n;
      return `${nl(kw)} kW`;
    })
    .replace(/\bturbo\b/gi, "turbo")
    .replace(/\s+/g, " ")
    .trim();
}

/** Peak power in kW, for ordering only (first number in the field). */
export function powerKw(raw?: string | null): number | undefined {
  const m = raw?.match(/(\d[\d.,]*)\s*(kw|w)\b/i);
  if (!m) return undefined;
  const n = parseNumber(m[1]);
  return m[2].toLowerCase() === "w" ? n / 1000 : n;
}

/** Units and approximations: "+- 120Km" → "ca. 120 km", "45 / 95 Km/U" → "45 / 95 km/u", "59 kg" stays. */
export function tidySpec(raw?: string | null): string | undefined {
  const v = raw?.trim();
  if (!v || /^none$/i.test(v)) return undefined;
  return v
    .replace(/^\s*(\+\s*-|±|\+\/-)\s*/i, "ca. ")
    .replace(/\s(\+\s*-|±)\s*/g, " ca. ")
    .replace(/km\s*\/\s*[uh]\b/gi, "km/u")
    .replace(/(\d)\s*km\b/gi, "$1 km")
    .replace(/(\d)\s*kg\b/gi, "$1 kg")
    .replace(/\bKg\b/g, "kg")
    .replace(/\s+/g, " ")
    .trim();
}

export function plateText(p: Product): string {
  const label = registrationLabel(p);
  if (label) return label;
  return getRegistration(p).offroad ? "Geen (offroad)" : "Op aanvraag";
}

export function priceText(p: Product): string {
  return p.status === "sold-out" ? `${formatPrice(p.price)} (uitverkocht)` : formatPrice(p.price);
}

/** One spec row of a comparison table: label plus the tidy value for each model ("–" when the data has none). */
export type SpecKey = "power" | "battery" | "topSpeed" | "range" | "weight" | "plate" | "price";

export const SPEC_LABELS: Record<SpecKey, string> = {
  power: "Vermogen (max., fabrieksopgave)",
  battery: "Accu",
  topSpeed: "Topsnelheid",
  range: "Actieradius (fabrieksopgave)",
  weight: "Gewicht",
  plate: "Kenteken",
  price: "Prijs bij EWaves",
};

export function specValue(p: Product | undefined, key: SpecKey): string {
  if (!p) return "–";
  switch (key) {
    case "power": return formatPower(p.power) ?? "–";
    case "battery": return tidySpec(p.battery)?.replace(/^Accu:\s*/i, "") ?? "–";
    case "topSpeed": return tidySpec(p.topSpeed) ?? "–";
    case "range": return tidySpec(p.range) ?? "–";
    case "weight": return tidySpec(p.weight) ?? "–";
    case "plate": return plateText(p);
    case "price": return priceText(p);
  }
}
