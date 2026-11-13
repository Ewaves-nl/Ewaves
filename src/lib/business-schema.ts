import type { SiteContent } from "@/lib/site-content";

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
