// Browser- and server-safe helpers that auto-correct customer contact input
// so checkout never gets blocked by formatting mistakes.

const DIAL: Record<string, string> = { NL: "31", BE: "32", DE: "49", FR: "33" };

export function countryToCode(country: string | null | undefined): "NL" | "BE" | "DE" | "FR" {
  const c = country ?? "";
  if (/belg/i.test(c)) return "BE";
  if (/german|duits/i.test(c)) return "DE";
  if (/france|frank/i.test(c)) return "FR";
  return "NL";
}

/** Returns an E.164 phone number (e.g. +31612345678) or null when it can't be made valid. */
export function normalizePhone(raw: string | null | undefined, countryCode = "NL"): string | null {
  if (!raw) return null;
  let s = raw.trim().replace(/[^\d+]/g, "");
  if (!s) return null;
  if (s.startsWith("00")) s = "+" + s.slice(2);
  s = s.replace(/(?!^)\+/g, "");
  if (!s.startsWith("+")) {
    const dial = DIAL[countryCode] ?? "31";
    if (s.startsWith(dial) && s.length >= dial.length + 8) s = "+" + s;
    else s = "+" + dial + s.replace(/^0+/, "");
  }
  // Drop trunk zero after country code: +31 06... -> +316...
  s = s.replace(/^\+(31|32|49|33)0/, "+$1");
  const digits = s.slice(1);
  if (!/^\d{8,15}$/.test(digits)) return null;
  return s;
}

/** Nice display/storage format; falls back to the trimmed raw input. */
export function cleanPhone(raw: string, countryCode = "NL"): string {
  return normalizePhone(raw, countryCode) ?? raw.trim();
}

export function normalizePostal(raw: string, countryCode = "NL"): string {
  const s = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (countryCode === "NL") {
    const m = s.match(/^(\d{4})([A-Z]{2})$/);
    if (m) return `${m[1]} ${m[2]}`;
  }
  return raw.trim().toUpperCase().replace(/\s+/g, " ");
}

export function normalizeEmail(raw: string): string {
  return raw.trim().replace(/\s+/g, "").replace(/,/g, ".").toLowerCase();
}
