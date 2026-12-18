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
    /** Bank account for bank-transfer orders; shown in the order mail and on the order page. */
    iban?: string;
    iban_name?: string;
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
    // No fixed opening hours: showroom and werkplaats are only open by appointment.
    hours: [{ day: "Showroom en werkplaats", time: "Uitsluitend op afspraak" }],
  },
  socials: {
    instagram: "https://instagram.com/ewaves.nl",
    tiktok: "https://tiktok.com/@ewaves.nl",
    youtube: "https://youtube.com/@ewaves",
  },
  hero: {
    eyebrow: "E-Crosser dealer, Heemstede",
    title_main: "Elektrisch crossen,",
    title_accent: "met kenteken",
    subtitle:
      "Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx, uit voorraad of op aanvraag. Mét kenteken, mét fabrieksgarantie, mét eigen werkplaats, op afspraak te bekijken in Heemstede.",
    primary_cta_label: "Bekijk motoren",
    primary_cta_to: "/e-crossers",
    secondary_cta_label: "Plan proefrit",
    secondary_cta_to: "/contact",
  },
  usps: [
    { icon: "Truck", label: "Bezorging NL, BE, DE" },
    { icon: "Shield", label: "Garantie op nieuwe modellen" },
    { icon: "Wrench", label: "Eigen werkplaats" },
    { icon: "MapPin", label: "Showroom op afspraak" },
  ],
  nav: {
    items: [
      { to: "/e-crossers", label: "E-Crossers" },
      { to: "/occasions", label: "Occasions" },
      { to: "/onderdelen", label: "Onderdelen" },
      { to: "/tuning", label: "Tuning" },
      { to: "/werkplaats", label: "Werkplaats" },
      { to: "/vergelijken", label: "Vergelijken" },
      { to: "/blog", label: "Blog & nieuws" },
      { to: "/contact", label: "Contact" },
    ],
    cta_label: "Bekijk motoren",
    cta_to: "/e-crossers",
  },
  footer: {
    description:
      "Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx. Verkoop, onderdelen en eigen werkplaats in Heemstede, uitsluitend op afspraak.",
    columns: [
      {
        title: "Motoren",
        links: [
          { to: "/e-crossers", label: "Alle modellen" },
          { to: "/occasions", label: "Occasions" },
          { to: "/elektrische-crossmotor-met-kenteken", label: "Elektrische crossmotor met kenteken" },
          { to: "/vergelijken", label: "Beste elektrische crossmotor" },
          { to: "/e-crossers/altis-sigma", label: "Altis Sigma" },
          { to: "/e-crossers/79bike-falcon-pro", label: "79Bike Falcon Pro" },
          { to: "/e-crossers/e-ride-pro-4-0-short-seat-road-legal", label: "E-Ride Pro 4.0" },
          { to: "/blog/hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor", label: "Hoe oud moet je zijn?" },
        ],
      },
      {
        title: "Merken",
        links: [
          { to: "/sur-ron", label: "Sur-Ron" },
          { to: "/talaria", label: "Talaria" },
          { to: "/e-ride-pro", label: "E-Ride Pro" },
          { to: "/79bike", label: "79Bike" },
          { to: "/altis", label: "Altis" },
          { to: "/apexx", label: "Apexx" },
        ],
      },
      {
        title: "Shop",
        links: [
          { to: "/onderdelen", label: "Onderdelen" },
          { to: "/tuning", label: "Tuning" },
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
          { to: "/nieuws", label: "Laatste nieuws" },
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
    default_title: "EWaves | Specialist in elektrische crossmotoren",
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
