import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type NavItem = { to: string; label: string };
export type FooterLink = { to: string; label: string; search?: Record<string, string> };
export type FooterColumn = { title: string; links: FooterLink[] };
export type UspItem = { icon: string; label: string };

export type SiteContent = {
  company: {
    name: string;
    tagline: string;
    email: string;
    phone: string;
    whatsapp: string;
    address_line1: string;
    address_line2?: string;
    postal_code: string;
    city: string;
    country: string;
    hours: { day: string; time: string }[];
    kvk?: string;
    btw?: string;
  };
  socials: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
    facebook?: string;
    linkedin?: string;
  };
  hero: {
    eyebrow: string;
    title_main: string;
    title_accent: string;
    subtitle: string;
    primary_cta_label: string;
    primary_cta_to: string;
    secondary_cta_label: string;
    secondary_cta_to: string;
  };
  usps: UspItem[];
  nav: { items: NavItem[]; cta_label: string; cta_to: string };
  footer: {
    description: string;
    columns: FooterColumn[];
    bottom_links: NavItem[];
    copyright_extra: string;
  };
  seo: {
    default_title: string;
    default_description: string;
    default_og_image?: string;
    keywords?: string;
  };
  pages: Record<string, { title?: string; intro?: string; body?: string; seo_title?: string; seo_description?: string }>;
};

export const DEFAULT_CONTENT: SiteContent = {
  company: {
    name: "EWaves",
    tagline: "Specialist in elektrische crossmotoren",
    email: "info@ewaves.nl",
    phone: "+31 6 13793079",
    whatsapp: "31613793079",
    address_line1: "Cruquiusweg 114A-04",
    postal_code: "2103 LT",
    city: "Heemstede",
    country: "Nederland",
    hours: [
      { day: "Ma t/m vr", time: "Op afspraak" },
      { day: "Za", time: "10:00 – 16:00 (op afspraak)" },
      { day: "Zo", time: "Gesloten" },
    ],
  },
  socials: {
    instagram: "https://instagram.com/ewaves.nl",
    tiktok: "https://tiktok.com/@ewaves.nl",
    youtube: "https://youtube.com/@ewaves",
  },
  hero: {
    eyebrow: "E-Crosser dealer · Heemstede",
    title_main: "Elektrisch crossen,",
    title_accent: "met kenteken",
    subtitle:
      "De grootste voorraad Sur-Ron, Talaria, E-Ride Pro en 79Bike van Nederland. Mét kenteken, mét fabrieksgarantie, mét eigen werkplaats — vandaag te bekijken in Heemstede.",
    primary_cta_label: "Bekijk motoren",
    primary_cta_to: "/e-crossers",
    secondary_cta_label: "Plan proefrit",
    secondary_cta_to: "/contact",
  },
  usps: [
    { icon: "Truck", label: "Bezorging NL · BE · DE" },
    { icon: "Shield", label: "Garantie op nieuwe modellen" },
    { icon: "Wrench", label: "Eigen werkplaats" },
    { icon: "MapPin", label: "Showroom op afspraak" },
  ],
  nav: {
    items: [
      { to: "/e-crossers", label: "E-Crossers" },
      { to: "/occasions", label: "Occasions" },
      { to: "/onderdelen", label: "Onderdelen" },
      { to: "/accessoires", label: "Accessoires" },
      { to: "/werkplaats", label: "Werkplaats" },
      { to: "/blog", label: "Blog" },
      { to: "/contact", label: "Contact" },
    ],
    cta_label: "Bekijk motoren",
    cta_to: "/e-crossers",
  },
  footer: {
    description:
      "Dé Nederlandse specialist in elektrische crossmotoren. Verkoop, onderdelen, accessoires en eigen werkplaats onder één dak.",
    columns: [
      {
        title: "Motoren",
        links: [
          { to: "/e-crossers", label: "Alle modellen" },
          { to: "/occasions", label: "Occasions" },
          { to: "/e-crossers", label: "Instap modellen", search: { cat: "instap" } },
          { to: "/e-crossers", label: "Gevorderde modellen", search: { cat: "gevorderd" } },
          { to: "/e-crossers", label: "High-end modellen", search: { cat: "high-end" } },
        ],
      },
      {
        title: "Shop",
        links: [
          { to: "/onderdelen", label: "Onderdelen" },
          { to: "/accessoires", label: "Accessoires" },
          { to: "/winkelwagen", label: "Winkelwagen" },
        ],
      },
      {
        title: "Service",
        links: [
          { to: "/werkplaats", label: "Werkplaats" },
          { to: "/service", label: "Service & garantie" },
          { to: "/contact", label: "Afspraak maken" },
        ],
      },
      {
        title: "Bedrijf",
        links: [
          { to: "/over-ons", label: "Over EWaves" },
          { to: "/blog", label: "Blog & nieuws" },
          { to: "/contact", label: "Contact" },
        ],
      },
    ],
    bottom_links: [
      { to: "/contact", label: "Contact" },
      { to: "/service", label: "Service & garantie" },
      { to: "/over-ons", label: "Over ons" },
      { to: "/privacy", label: "Privacy & beveiliging" },
    ],
    copyright_extra: "Bezorging in Nederland, België en Duitsland.",
  },
  seo: {
    default_title: "EWaves — Specialist in elektrische crossmotoren",
    default_description:
      "EWaves is dé Nederlandse specialist in elektrische crossmotoren. Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en meer.",
    keywords: "Sur-Ron, Talaria, E-Ride Pro, 79Bike, elektrische crossmotor",
  },
  pages: {},
};

function deepMerge<T>(base: T, override: any): T {
  if (override == null || typeof override !== "object" || Array.isArray(override)) {
    return (override ?? base) as T;
  }
  const out: any = Array.isArray(base) ? [...(base as any)] : { ...(base as any) };
  for (const k of Object.keys(override)) {
    out[k] = deepMerge((base as any)?.[k], override[k]);
  }
  return out;
}

let _cache: SiteContent | null = null;
let _listeners = new Set<(c: SiteContent) => void>();

async function fetchContent(): Promise<SiteContent> {
  const { data } = await supabase.rpc("get_public_site_settings");
  const row = Array.isArray(data) ? data[0] : data;
  const merged = deepMerge(DEFAULT_CONTENT, (row as any)?.content ?? {});
  _cache = merged;
  _listeners.forEach((l) => l(merged));
  return merged;
}

export function useSiteContent(): SiteContent {
  const [c, setC] = useState<SiteContent>(_cache ?? DEFAULT_CONTENT);
  useEffect(() => {
    _listeners.add(setC);
    if (!_cache) fetchContent();
    return () => {
      _listeners.delete(setC);
    };
  }, []);
  return c;
}

export async function saveSiteContent(content: SiteContent) {
  const { data, error } = await supabase
    .from("site_settings")
    .update({ content: content as any, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("id");
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("Geen rechten om instellingen op te slaan. Log opnieuw in als admin.");
  }
  await fetchContent();
}
