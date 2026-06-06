import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "./products";

export type CartOptions = {
  colorId?: string;
  colorLabel?: string;
  withPlate?: boolean;
  fulfillment?: "deliver" | "pickup";
};
export type CartItem = { slug: string; qty: number; options?: CartOptions };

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

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch {/* ignore */}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {/* ignore */}
  }, [items]);

  const add = useCallback((slug: string, qty = 1, options?: CartOptions) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.slug === slug);
      if (ex) return prev.map((i) => i.slug === slug ? { ...i, qty: i.qty + qty, options: options ?? i.options } : i);
      return [...prev, { slug, qty, options }];
    });
  }, []);
  const remove = useCallback((slug: string) => setItems((p) => p.filter((i) => i.slug !== slug)), []);
  const setQty = useCallback((slug: string, qty: number) => {
    setItems((p) => qty <= 0 ? p.filter((i) => i.slug !== slug) : p.map((i) => i.slug === slug ? { ...i, qty } : i));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const detailed = useMemo(
    () => items.map((i) => ({ ...i, product: products.find((p) => p.slug === i.slug)! })).filter((i) => i.product),
    [items],
  );
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const total = useMemo(() => detailed.reduce((s, i) => s + i.product.price * i.qty, 0), [detailed]);

  return <Ctx.Provider value={{ items, detailed, count, total, add, remove, setQty, clear }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
