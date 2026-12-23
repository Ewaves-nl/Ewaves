/** Owner-confirmed business facts, shared by visible copy, JSON-LD and llms.txt so they never disagree. */
export const SITE_URL = "https://ewaves.nl";

export const NAP = {
  name: "EWaves",
  street: "Cruquiusweg 114A-04",
  postalCode: "2103 LT",
  city: "Heemstede",
  phone: "+31 6 13793079",
  phoneTel: "+31613793079",
  email: "info@ewaves.nl",
  mapsUrl: "https://maps.app.goo.gl/T9GL78ig2EojF2nv7",
} as const;

/**
 * Where customers write a Google review. TODO (eigenaar): vervang door de directe link uit je Google-bedrijfsprofiel
 * ("Vraag om reviews"), zodat het reviewvenster meteen opent; nu opent het bedrijfsprofiel in Google Maps.
 */
export const GOOGLE_REVIEW_URL = NAP.mapsUrl;
/**
 * Score and review count of the Google Business Profile, as shown there (checked 2026-12-18).
 * Update both numbers when they change on Google; the site never averages its own picked testimonials
 * into a "Google" score, because that would differ from what searchers see on the listing.
 */
export const GOOGLE_RATING = { value: 4.9, count: 14, checked: "2026-12-18" } as const;
export const GOOGLE_RATING_LABEL = `${GOOGLE_RATING.value.toFixed(1).replace(".", ",")} uit 5 (${GOOGLE_RATING.count} reviews)`;

export const NAP_ADDRESS = `${NAP.street}, ${NAP.postalCode} ${NAP.city}`;

/** Brands EWaves is official dealer of, in the agreed order. */
export const DEALER_BRANDS = ["Sur-Ron", "Talaria", "E-Ride Pro", "79Bike", "Altis", "Apexx"] as const;
/** Brands only supplied on request: no models, prices or product pages. */
export const ON_REQUEST_BRANDS = ["Ventus", "Stark"] as const;

/** Brand landing pages, one per dealer brand, in the agreed order. */
export const BRAND_PAGES = [
  { brand: "Sur-Ron", to: "/sur-ron" },
  { brand: "Talaria", to: "/talaria" },
  { brand: "E-Ride Pro", to: "/e-ride-pro" },
  { brand: "79Bike", to: "/79bike" },
  { brand: "Altis", to: "/altis" },
  { brand: "Apexx", to: "/apexx" },
] as const;

/** Commercial landing page for "elektrische crossmotor met kenteken". */
export const PLATE_PAGE = "/elektrische-crossmotor-met-kenteken" as const;
/** Main guide on L1e vs L3e; other plate articles link here. */
export const PLATE_GUIDE = "/blog/e-crosser-kenteken-l1e-l3e-uitleg" as const;

export type BrandPagePath = (typeof BRAND_PAGES)[number]["to"];

export function brandPage(brand: string | null | undefined): BrandPagePath | undefined {
  return BRAND_PAGES.find((b) => b.brand.toLowerCase() === String(brand ?? "").toLowerCase())?.to;
}

/** Comparison pages per brand pair (slug order as published). */
export const COMPARISONS = [
  { to: "/vergelijken/talaria-vs-sur-ron", brands: ["Talaria", "Sur-Ron"], label: "Talaria vs Sur-Ron" },
  { to: "/vergelijken/sur-ron-vs-79bike", brands: ["Sur-Ron", "79Bike"], label: "Sur-Ron vs 79Bike" },
  { to: "/vergelijken/sur-ron-vs-e-ride-pro", brands: ["Sur-Ron", "E-Ride Pro"], label: "Sur-Ron vs E-Ride Pro" },
  { to: "/vergelijken/talaria-vs-79bike", brands: ["Talaria", "79Bike"], label: "Talaria vs 79Bike" },
  { to: "/vergelijken/talaria-vs-e-ride-pro", brands: ["Talaria", "E-Ride Pro"], label: "Talaria vs E-Ride Pro" },
  { to: "/vergelijken/79bike-vs-e-ride-pro", brands: ["79Bike", "E-Ride Pro"], label: "79Bike vs E-Ride Pro" },
] as const;

export function comparisonsFor(brand: string | null | undefined) {
  const b = String(brand ?? "").toLowerCase();
  return COMPARISONS.filter((c) => c.brands.some((x) => x.toLowerCase() === b));
}

export const DEALER_LINE = `Officieel dealer van ${DEALER_BRANDS.slice(0, -1).join(", ")} en ${DEALER_BRANDS[DEALER_BRANDS.length - 1]}`;
export const ON_REQUEST_LINE = "Ventus en Stark leveren we op aanvraag.";
export const VISIT_LINE = "Bezoek uitsluitend op afspraak: plan via WhatsApp, telefoon of het contactformulier.";
export const SHOWROOM_LINE = "Showroom en werkplaats in Heemstede, uitsluitend op afspraak.";
/** Motorcycle delivery is never free; parts keep their own shipping terms. */
export const MOTOR_DELIVERY_LINE = "Bezorging in NL, BE en DE in overleg (kosten op aanvraag)";

/** Owner-confirmed (december 2026): years of experience with electric crossbikes. Update when it changes. */
export const EXPERIENCE_YEARS = 3;
export const EXPERIENCE_LINE = `${EXPERIENCE_YEARS} jaar ervaring met elektrische crossmotoren`;

/** Workshop labour rates as agreed for the service price list (work time × hourly rate); shared by /werkplaats and llms.txt. */
export const WORKSHOP_RATES = [
  { label: "Uurtarief werkplaats", value: "€ 100 excl. BTW (€ 121 incl. BTW)" },
  { label: "Prijsberekening", value: "Werktijd × uurtarief, afgerond op € 5" },
  { label: "Minimumbedrag", value: "€ 20" },
  { label: "Onderdelen", value: "Niet inbegrepen, wordt apart berekend" },
] as const;

/** Offer return policy for motorcycles: statutory 14-day withdrawal, no free-return or free-shipping claim. */
export function motorReturnPolicy() {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: ["NL", "BE", "DE"],
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 14,
  } as const;
}
