import type { SiteContent } from "@/lib/site-content";

const DAYS: Record<string, string> = {
  ma: "Monday", di: "Tuesday", wo: "Wednesday", do: "Thursday", vr: "Friday", za: "Saturday", zo: "Sunday",
};
const ORDER = ["ma", "di", "wo", "do", "vr", "za", "zo"];

/** Convert site_settings hours rows (e.g. "Ma t/m vr" / "10:00 – 16:00") into schema.org specs. Closed or non-time rows are skipped. */
export function parseOpeningHours(hours: { day: string; time: string }[] | undefined) {
  const out: { "@type": "OpeningHoursSpecification"; dayOfWeek: string[]; opens: string; closes: string }[] = [];
  for (const h of hours ?? []) {
    const m = /(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/.exec(h.time ?? "");
    if (!m) continue;
    const days = new Set<string>();
    const d = (h.day ?? "").toLowerCase();
    const range = /\b(ma|di|wo|do|vr|za|zo)\w*\s*(?:t\/m|tot en met|-|–)\s*(ma|di|wo|do|vr|za|zo)/.exec(d);
    if (range) {
      const a = ORDER.indexOf(range[1]);
      const b = ORDER.indexOf(range[2]);
      for (let i = a; i <= b; i++) days.add(DAYS[ORDER[i]]);
    }
    for (const t of d.match(/\b(ma|di|wo|do|vr|za|zo)/g) ?? []) days.add(DAYS[t]);
    if (days.size === 0) continue;
    const pad = (x: string) => x.padStart(2, "0");
    out.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ORDER.map((k) => DAYS[k]).filter((x) => days.has(x)),
      opens: `${pad(m[1])}:${m[2]}`,
      closes: `${pad(m[3])}:${m[4]}`,
    });
  }
  return out;
}

export function businessAddress(c: SiteContent["company"]) {
  return {
    "@type": "PostalAddress",
    streetAddress: c.address_line1,
    addressLocality: c.city,
    postalCode: c.postal_code,
    addressRegion: "Noord-Holland",
    addressCountry: "NL",
  };
}

export function socialLinks(s: SiteContent["socials"] | undefined) {
  return Object.values(s ?? {}).filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u.trim())).map((u) => u.trim());
}

export function telE164(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits : `+${digits}`;
}
