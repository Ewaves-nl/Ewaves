import { normalizeStreet } from "./registration";
// Echte product data van ewaves.nl
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fixGallery, fixPhoto } from "@/lib/photo-fixes";

export type SpecRow = { label: string; value: string };
export type ColorVariant = { id: string; label: string; swatch: string; image: string; images?: string[] };

export type Product = {
  slug: string;
  name: string;
  brand: Brand | string;
  price: number;
  oldPrice?: number;
  status: "available" | "sold-out" | "sale" | "deal";
  badge?: string;
  category: "instap" | "gevorderd" | "high-end";
  street?: "L1e" | "L3e" | "offroad" | string;
  power?: string;
  topSpeed?: string;
  range?: string;
  weight?: string;
  battery?: string;
  shortDescription: string;
  seoTitle?: string;
  metaDescription?: string;
  longDescription?: string;
  imageUrl?: string;
  gallery?: string[];
  specs?: SpecRow[];
  colors?: ColorVariant[];
  stock?: number;
  supportsPlate?: boolean;
  isOccasion?: boolean;
  isFeatured?: boolean;
  sku?: string;
  productType?: string;
};

export function mapDbProduct(row: any): Product {
  return {
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    price: Number(row.price),
    oldPrice: row.old_price != null ? Number(row.old_price) : undefined,
    status: row.status,
    badge: row.badge ?? undefined,
    category: row.category,
    street: normalizeStreet(row.street),
    power: row.power ?? undefined,
    topSpeed: row.top_speed ?? undefined,
    range: row.range_km ?? undefined,
    weight: row.weight ?? undefined,
    battery: row.battery ?? undefined,
    shortDescription: row.short_description ?? "",
    seoTitle: row.seo_title || undefined,
    metaDescription: row.meta_description || undefined,
    longDescription: row.long_description ?? undefined,
    imageUrl: fixPhoto(row.image_url),
    gallery: fixGallery(Array.isArray(row.gallery) ? row.gallery : []),
    specs: Array.isArray(row.specs) ? row.specs : [],
    colors: Array.isArray(row.colors) ? row.colors.map((c: any) => ({ ...c, images: Array.isArray(c.images) ? c.images : (c.image ? [c.image] : []) })) : [],
    stock: row.stock ?? 0,
    supportsPlate: row.supports_plate ?? false,
    isOccasion: row.is_occasion ?? false,
    isFeatured: row.is_featured ?? false,
    sku: row.sku || row.article_number || undefined,
    productType: row.product_type ?? undefined,
  };
}

/** Server-safe loader for visible products of the given type(s). */
export async function fetchDbProducts(productType: string | string[] = "e-crosser"): Promise<Product[]> {
  const types = Array.isArray(productType) ? productType : [productType];
  const { data } = await supabase.from("products").select("*").eq("is_visible", true).in("product_type", types).order("sort_order");
  return (data ?? []).map(mapDbProduct);
}

export function useDbProducts(productType: string | string[] = "e-crosser", initial?: Product[] | null) {
  const [items, setItems] = useState<Product[] | null>(initial ?? null);
  const key = Array.isArray(productType) ? productType.join(",") : productType;
  const [skip] = useState(() => !!initial);
  useEffect(() => {
    if (skip) return;
    const types = Array.isArray(productType) ? productType : [productType];
    supabase
      .from("products")
      .select("*")
      .eq("is_visible", true)
      .in("product_type", types)
      .order("sort_order")
      .then(({ data }) => setItems((data ?? []).map(mapDbProduct)));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return items;
}


export type Brand = "Sur-Ron" | "Talaria" | "E-Ride Pro" | "79Bike" | "Altis" | "Ventus" | "Stark" | "Apexx";

export const brands: { name: Brand; tagline: string }[] = [
  { name: "Sur-Ron", tagline: "De oorsprong van de e-crosser." },
  { name: "Talaria", tagline: "Lichtgewicht performance." },
  { name: "E-Ride Pro", tagline: "Snel en wendbaar." },
  { name: "79Bike", tagline: "Veel motor voor je geld." },
  { name: "Altis", tagline: "Robuust en serieus." },
  { name: "Ventus", tagline: "Hoger segment, hoge afwerking." },
  { name: "Stark", tagline: "High-end racemachines." },
  { name: "Apexx", tagline: "Brits ontworpen, licht en wendbaar." },
];

export const products: Product[] = [
  {
    slug: "79bike-falcon-pro",
    name: "79Bike Falcon Pro: L1e",
    brand: "79Bike",
    price: 4490,
    oldPrice: 4999,
    status: "deal",
    badge: "€500 korting",
    category: "instap",
    street: "L1e",
    power: "10.000 W",
    topSpeed: "45 / 95 km/u",
    range: "tot 120 km",
    weight: "59 kg",
    battery: "72V 35Ah (LG)",
    shortDescription:
      "Krachtige elektrische crosser met een goede balans tussen vermogen en controle.",
  },
  {
    slug: "79bike-gt",
    name: "79Bike GT",
    brand: "79Bike",
    price: 5949,
    oldPrice: 5999,
    status: "sale",
    category: "gevorderd",
    street: "offroad",
    shortDescription: "Sportieve offroad uitvoering met krachtige aandrijflijn.",
  },
  {
    slug: "altis-sigma",
    name: "Altis Sigma",
    brand: "Altis",
    price: 6999,
    status: "available",
    category: "gevorderd",
    street: "offroad",
    power: "23 kW",
    battery: "98V",
    shortDescription:
      "Serieuze machine, geen lichte speelse e-crosser. Hoger zit­comfort en stevige bouw.",
  },
  {
    slug: "altis-omega",
    name: "Altis Omega",
    brand: "Altis",
    price: 8999,
    status: "sold-out",
    category: "high-end",
    street: "offroad",
    shortDescription: "High-end Altis model voor de veeleisende rijder.",
  },
  {
    slug: "surron-hyper-bee",
    name: "Sur-Ron Hyper Bee",
    brand: "Sur-Ron",
    price: 3250,
    status: "sold-out",
    category: "instap",
    street: "offroad",
    shortDescription: "Compact en wendbaar instapmodel van Sur-Ron.",
  },
  {
    slug: "surron-light-bee",
    name: "Sur-Ron Light Bee",
    brand: "Sur-Ron",
    price: 4799,
    status: "sold-out",
    category: "instap",
    street: "offroad",
    shortDescription: "Licht en wendbaar instapmodel met veel onderdelen en upgrades verkrijgbaar.",
  },
  {
    slug: "surron-ultra-bee-hp-2025-l3e",
    name: "Sur-Ron Ultra Bee HP 2025: L3e",
    brand: "Sur-Ron",
    price: 7199,
    status: "available",
    category: "high-end",
    street: "L3e",
    shortDescription:
      "Nieuwste Ultra Bee HP met motor­kenteken.",
  },
  {
    slug: "e-ride-pro-2-0",
    name: "E-Ride Pro 2.0",
    brand: "E-Ride Pro",
    price: 5649,
    status: "available",
    category: "instap",
    street: "offroad",
    shortDescription: "Toegankelijk instap E-Ride model met sterke specs.",
  },
  {
    slug: "e-ride-pro-3-0",
    name: "E-Ride Pro 3.0",
    brand: "E-Ride Pro",
    price: 6499,
    status: "available",
    category: "gevorderd",
    street: "offroad",
    shortDescription: "Doorontwikkelde 3.0 met meer vermogen en bereik.",
  },
  {
    slug: "e-ride-pro-sr",
    name: "E-Ride Pro SR",
    brand: "E-Ride Pro",
    price: 7449,
    oldPrice: 7499,
    status: "sale",
    category: "high-end",
    street: "offroad",
    power: "25 kW (piek)",
    shortDescription:
      "Flagship van E-Ride. Bizar vermogen voor zo'n lichte e-motor. 6 maanden door ons gereden.",
  },
  {
    slug: "talaria-komodo",
    name: "Talaria Komodo",
    brand: "Talaria",
    price: 6849,
    status: "sold-out",
    category: "high-end",
    street: "offroad",
    shortDescription: "Nieuwe high-end Talaria met agressieve geometrie.",
  },
  {
    slug: "talaria-sting-mx5",
    name: "Talaria Sting MX5",
    brand: "Talaria",
    price: 5399,
    status: "sold-out",
    category: "instap",
    street: "offroad",
    shortDescription: "Doorontwikkelde Sting MX5. Wendbaar en lichtgewicht.",
  },
  {
    slug: "ventus-v1-plus",
    name: "Ventus V1+",
    brand: "Ventus",
    price: 7699,
    status: "sold-out",
    category: "gevorderd",
    street: "offroad",
    power: "28 kW",
    shortDescription:
      "Hoger segment afwerking en specs. Sterk opkomend op de Nederlandse markt.",
  },
  {
    slug: "stark-varg-alpha-80pk",
    name: "Stark VARG Alpha: 80pk",
    brand: "Stark",
    price: 9999,
    status: "sold-out",
    category: "high-end",
    street: "offroad",
    power: "80 pk",
    shortDescription: "High-end electric race machine van Stark Future.",
  },
];

export const categories = [
  { id: "instap", label: "Instap modellen", power: "4–14 kW" },
  { id: "gevorderd", label: "Gevorderde modellen", power: "16–28 kW" },
  { id: "high-end", label: "High-end modellen", power: "25–60 kW" },
] as const;

export function formatPrice(n: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2,
  }).format(n);
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
