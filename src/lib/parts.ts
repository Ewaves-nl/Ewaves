import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type PartCategory = {
  id: string;
  slug: string;
  title: string;
  short_description: string | null;
  banner_url: string | null;
  image_url: string | null;
  icon: string | null;
  bg_color: string | null;
  label: string | null;
  is_active: boolean;
  sort_order: number;
  seo_title: string | null;
  meta_description: string | null;
  og_image: string | null;
};

export type PartProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  sku: string | null;
  article_number: string | null;
  subcategory: string | null;
  price: number;
  old_price: number | null;
  vat_percent: number;
  stock: number;
  stock_status: string;
  delivery_time: string | null;
  status: string;
  badge: string | null;
  is_new: boolean;
  is_bestseller: boolean;
  is_sale: boolean;
  is_featured: boolean;
  short_description: string | null;
  long_description: string | null;
  image_url: string | null;
  gallery: string[];
  color: string | null;
  weight: string | null;
  dimensions: string | null;
  warranty: string | null;
  compatible_models: string[];
  specs: { label: string; value: string }[];
  is_visible: boolean;
  sort_order: number;
  part_category_id: string | null;
  seo_title: string | null;
  meta_description: string | null;
  updated_at?: string;
};

export function slugify(s: string) {
  return s.toLowerCase().trim()
    .replace(/[àáâãäå]/g, "a").replace(/[èéêë]/g, "e").replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o").replace(/[ùúûü]/g, "u").replace(/[ñ]/g, "n")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** Merken waarvoor wij onderdelen op voorraad hebben. */
export const PART_BRANDS = [
  {
    id: "79Bike",
    slug: "79bike",
    label: "79Bike",
    tagline: "Falcon Pro & Falcon GT",
    description: "Originele 79Bike onderdelen en performance upgrades voor de Falcon Pro en GT.",
  },
  {
    id: "Altis",
    slug: "altis",
    label: "Altis",
    tagline: "Sigma & Sigma MX",
    description: "Originele Altis Powersports onderdelen voor de Sigma en Sigma MX (2025, Limited & 2026).",
  },
] as const;

export function brandFromSlug(slug?: string | null) {
  if (!slug) return null;
  return PART_BRANDS.find((b) => b.slug === slug.toLowerCase()) ?? null;
}

export function useSearchPartProducts(query: string, brand?: string | null) {
  const [results, setResults] = useState<PartProduct[] | null>(null);
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults(null); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      // Strip PostgREST filter syntax characters so search text can't inject filters.
      const safe = q.replace(/[,()*%\\:."']/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
      if (!safe) { if (!cancelled) setResults([]); return; }
      const like = `%${safe}%`;
      let req = supabase
        .from("products").select("*")
        .eq("is_visible", true)
        .eq("product_type", "onderdeel");
      if (brand) req = req.eq("brand", brand);
      const { data } = await req
        .or(`name.ilike.${like},brand.ilike.${like},sku.ilike.${like},article_number.ilike.${like},short_description.ilike.${like}`)
        .order("is_bestseller", { ascending: false })
        .order("name")
        .limit(60);
      if (!cancelled) setResults((data ?? []) as any);
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  }, [query, brand]);
  return results;
}

export type PartCategoryWithStats = PartCategory & { productCount: number; minPrice: number | null };

/** Server-safe loader: active categories with product count/min price (optionally one brand). */
export async function fetchActivePartCategories(brand?: string | null): Promise<PartCategoryWithStats[]> {
  const { data: cats } = await supabase.from("part_categories").select("*").eq("is_active", true).order("sort_order");
  let req = supabase.from("products").select("part_category_id, price").eq("is_visible", true).eq("product_type", "onderdeel");
  if (brand) req = req.eq("brand", brand);
  const { data: prods } = await req;
  const map = new Map<string, { count: number; min: number | null }>();
  (prods ?? []).forEach((p: any) => {
    if (!p.part_category_id) return;
    const cur = map.get(p.part_category_id) ?? { count: 0, min: null };
    cur.count++;
    const price = Number(p.price);
    if (price > 0 && (cur.min == null || price < cur.min)) cur.min = price;
    map.set(p.part_category_id, cur);
  });
  return (cats ?? [])
    .map((c: any) => ({ ...c, productCount: map.get(c.id)?.count ?? 0, minPrice: map.get(c.id)?.min ?? null }))
    .filter((c) => !brand || c.productCount > 0);
}

/** Server-safe loader: all visible parts (optionally one brand). */
export async function fetchAllPartProducts(brand?: string | null): Promise<PartProduct[]> {
  let req = supabase.from("products").select("*").eq("is_visible", true).eq("product_type", "onderdeel");
  if (brand) req = req.eq("brand", brand);
  const { data } = await req.order("is_bestseller", { ascending: false }).order("sort_order").order("name").limit(1000);
  return (data ?? []) as any;
}

/** Server-safe loader: one category + its products. */
export async function fetchPartCategoryBySlug(slug: string, brand?: string | null) {
  const { data: cat } = await supabase.from("part_categories").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!cat) return { category: null as PartCategory | null, products: [] as PartProduct[] };
  let req = supabase.from("products").select("*").eq("is_visible", true).eq("part_category_id", cat.id);
  if (brand) req = req.eq("brand", brand);
  const { data: prods } = await req.order("sort_order").order("name");
  return { category: cat as any as PartCategory, products: (prods ?? []) as any as PartProduct[] };
}

export function useActivePartCategories(brand?: string | null, initial?: PartCategoryWithStats[] | null) {
  const [items, setItems] = useState<PartCategoryWithStats[] | null>(initial ?? null);
  const [skip] = useState(() => !!initial);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; if (skip) return; }
    let cancelled = false;
    (async () => {
      const { data: cats } = await supabase
        .from("part_categories").select("*").eq("is_active", true).order("sort_order");
      let req = supabase
        .from("products").select("part_category_id, price").eq("is_visible", true).eq("product_type", "onderdeel");
      if (brand) req = req.eq("brand", brand);
      const { data: prods } = await req;
      const map = new Map<string, { count: number; min: number | null }>();
      (prods ?? []).forEach((p: any) => {
        if (!p.part_category_id) return;
        const cur = map.get(p.part_category_id) ?? { count: 0, min: null };
        cur.count++;
        const price = Number(p.price);
        if (price > 0 && (cur.min == null || price < cur.min)) cur.min = price;
        map.set(p.part_category_id, cur);
      });
      if (cancelled) return;
      setItems((cats ?? [])
        .map((c: any) => ({
          ...c,
          productCount: map.get(c.id)?.count ?? 0,
          minPrice: map.get(c.id)?.min ?? null,
        }))
        // Bij een merkkeuze tonen we alleen categorieën die dat merk ook echt heeft
        .filter((c) => !brand || c.productCount > 0));
    })();
    return () => { cancelled = true; };
  }, [brand]);
  return items;
}

export function usePartCategoryBySlug(slug: string, brand?: string | null, initial?: { category: PartCategory | null; products: PartProduct[] } | null) {
  const [state, setState] = useState<{ category: PartCategory | null; products: PartProduct[] } | null>(initial ?? null);
  const [skip] = useState(() => !!initial);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; if (skip) return; }
    let cancelled = false;
    setState(null);
    (async () => {
      const { data: cat } = await supabase
        .from("part_categories").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
      if (cancelled) return;
      if (!cat) { setState({ category: null, products: [] }); return; }
      let req = supabase
        .from("products").select("*")
        .eq("is_visible", true)
        .eq("part_category_id", cat.id);
      if (brand) req = req.eq("brand", brand);
      const { data: prods } = await req.order("sort_order").order("name");
      if (cancelled) return;
      setState({ category: cat as any, products: (prods ?? []) as any });
    })();
    return () => { cancelled = true; };
  }, [slug, brand]);
  return state;
}

/** All visible parts (optionally one brand) for the client-side filtered overview. */
export function useAllPartProducts(brand?: string | null, initial?: PartProduct[] | null) {
  const [items, setItems] = useState<PartProduct[] | null>(initial ?? null);
  const [skip] = useState(() => !!initial);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; if (skip) return; }
    let cancelled = false;
    setItems(null);
    (async () => {
      let req = supabase.from("products").select("*").eq("is_visible", true).eq("product_type", "onderdeel");
      if (brand) req = req.eq("brand", brand);
      const { data } = await req.order("is_bestseller", { ascending: false }).order("sort_order").order("name").limit(1000);
      if (!cancelled) setItems((data ?? []) as any);
    })();
    return () => { cancelled = true; };
  }, [brand]);
  return items;
}

/** Case-insensitive match on name, brand, SKU, article number and short description. */
export function partMatchesQuery(p: PartProduct, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return [p.name, p.brand, p.sku, p.article_number, p.short_description, ...(p.compatible_models ?? [])]
    .some((v) => typeof v === "string" && v.toLowerCase().includes(needle));
}
