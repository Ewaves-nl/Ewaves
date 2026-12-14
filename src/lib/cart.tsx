import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products as staticProducts, mapDbProduct, type Product } from "./products";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "./track";
import { RESERVATION_DEPOSIT } from "./reservation";

export type CartOptions = {
  colorId?: string;
  colorLabel?: string;
  withPlate?: boolean;
  fulfillment?: "deliver" | "pickup";
  /** Reserve with a deposit: only the deposit is paid now, the rest at pickup. */
  reservation?: boolean;
};
export type CartItem = { slug: string; qty: number; options?: CartOptions };

export const PLATE_FEE = 149.99;
export function lineUnitPrice(basePrice: number, options?: CartOptions) {
  if (options?.reservation) return RESERVATION_DEPOSIT;
  return basePrice + (options?.withPlate ? PLATE_FEE : 0);
}

type CartCtx = {
  items: CartItem[];
  detailed: (CartItem & { product: Product })[];
  count: number;
  total: number;
  add: (slug: string, qty?: number, options?: CartOptions) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ewaves_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch {/* ignore */}
  }, []);

  useEffect(() => {
    let alive = true;
    supabase
      .from("products")
      .select("*")
      .eq("is_visible", true)
      .then(({ data }) => {
        if (alive) setDbProducts((data ?? []).map(mapDbProduct));
      });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {/* ignore */}
  }, [items]);

  const add = useCallback((slug: string, qty = 1, options?: CartOptions) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.slug === slug);
      // A reservation is always one motorcycle; switching between buying and reserving replaces the line.
      if (ex) return prev.map((i) => i.slug === slug ? { ...i, qty: options?.reservation || i.options?.reservation !== options?.reservation ? qty : i.qty + qty, options: options ?? i.options } : i);
      return [...prev, { slug, qty, options }];
    });
    trackEvent("add_to_cart", { product_slug: slug, value: qty });
  }, []);
  const remove = useCallback((slug: string) => setItems((p) => p.filter((i) => i.slug !== slug)), []);
  const setQty = useCallback((slug: string, qty: number) => {
    setItems((p) => qty <= 0 ? p.filter((i) => i.slug !== slug) : p.map((i) => i.slug === slug ? { ...i, qty: i.options?.reservation ? 1 : qty } : i));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const allProducts = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of staticProducts) map.set(p.slug, p);
    for (const p of dbProducts) map.set(p.slug, p);
    return map;
  }, [dbProducts]);

  const detailed = useMemo(
    () => items.map((i) => ({ ...i, product: allProducts.get(i.slug)! })).filter((i) => i.product),
    [items, allProducts],
  );
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const total = useMemo(() => detailed.reduce((s, i) => s + lineUnitPrice(i.product.price, i.options) * i.qty, 0), [detailed]);

  return <Ctx.Provider value={{ items, detailed, count, total, add, remove, setQty, clear }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
