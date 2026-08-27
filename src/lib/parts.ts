import { useEffect, useState } from "react";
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

export function useSearchPartProducts(query: string) {
  const [results, setResults] = useState<PartProduct[] | null>(null);
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults(null); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const like = `%${q}%`;
      const { data } = await supabase
        .from("products").select("*")
        .eq("is_visible", true)
        .eq("product_type", "onderdeel")
        .or(`name.ilike.${like},brand.ilike.${like},sku.ilike.${like},article_number.ilike.${like},short_description.ilike.${like}`)
        .order("is_bestseller", { ascending: false })
        .order("name")
        .limit(60);
      if (!cancelled) setResults((data ?? []) as any);
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  }, [query]);
  return results;
}

export function useActivePartCategories() {
  const [items, setItems] = useState<(PartCategory & { productCount: number; minPrice: number | null })[] | null>(null);
  useEffect(() => {
    (async () => {
      const { data: cats } = await supabase
        .from("part_categories").select("*").eq("is_active", true).order("sort_order");
      const { data: prods } = await supabase
        .from("products").select("part_category_id, price").eq("is_visible", true).eq("product_type", "onderdeel");
      const map = new Map<string, { count: number; min: number | null }>();
      (prods ?? []).forEach((p: any) => {
        if (!p.part_category_id) return;
        const cur = map.get(p.part_category_id) ?? { count: 0, min: null };
        cur.count++;
        const price = Number(p.price);
        if (price > 0 && (cur.min == null || price < cur.min)) cur.min = price;
        map.set(p.part_category_id, cur);
      });
      setItems((cats ?? []).map((c: any) => ({
        ...c,
        productCount: map.get(c.id)?.count ?? 0,
        minPrice: map.get(c.id)?.min ?? null,
      })));
    })();
  }, []);
  return items;
}

export function usePartCategoryBySlug(slug: string) {
  const [state, setState] = useState<{ category: PartCategory | null; products: PartProduct[] } | null>(null);
  useEffect(() => {
    (async () => {
      const { data: cat } = await supabase
        .from("part_categories").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
      if (!cat) { setState({ category: null, products: [] }); return; }
      const { data: prods } = await supabase
        .from("products").select("*")
        .eq("is_visible", true)
        .eq("part_category_id", cat.id)
        .order("sort_order").order("name");
      setState({ category: cat as any, products: (prods ?? []) as any });
    })();
  }, [slug]);
  return state;
}
