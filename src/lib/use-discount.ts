import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useCart } from "@/lib/cart";
import { validateDiscountCode } from "@/lib/discount.functions";

const KEY = "ewaves_discount_code";

export type AppliedDiscount = { code: string; label: string; amount: number; total: number; subtotal: number };

/** Keeps one discount code per order, re-validated on the server whenever the cart changes. */
export function useDiscount(email?: string) {
  const { detailed } = useCart();
  const validate = useServerFn(validateDiscountCode);
  const [code, setCode] = useState<string | null>(null);
  const [applied, setApplied] = useState<AppliedDiscount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    try { const c = localStorage.getItem(KEY); if (c) setCode(c); } catch { /* ignore */ }
  }, []);

  const signature = JSON.stringify(detailed.map((i) => [i.slug, i.qty, !!i.options?.withPlate]));

  const run = useCallback(
    async (c: string, fromUser: boolean) => {
      if (detailed.length === 0) return;
      const id = ++reqId.current;
      setLoading(true);
      if (fromUser) setError(null);
      try {
        const res = await validate({
          data: {
            code: c,
            email: email && /@/.test(email) ? email : null,
            items: detailed.map((i) => ({ slug: i.slug, qty: i.qty, options: i.options ? { withPlate: !!i.options.withPlate } : null })),
          },
        });
        if (id !== reqId.current) return;
        if (res.ok) {
          setApplied({ code: res.code, label: res.label, amount: res.amount, total: res.total, subtotal: res.subtotal });
          setError(null);
          try { localStorage.setItem(KEY, res.code); } catch { /* ignore */ }
          setCode(res.code);
        } else {
          setApplied(null);
          setError(fromUser ? res.error : `Kortingscode ${c} is verwijderd: ${res.error}`);
          try { localStorage.removeItem(KEY); } catch { /* ignore */ }
          setCode(null);
        }
      } catch {
        if (id === reqId.current) setError("Kortingscode controleren lukte niet. Probeer opnieuw.");
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [signature, email],
  );

  // Re-validate stored code on load and whenever the cart (or e-mail) changes.
  useEffect(() => {
    if (code) run(code, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, email, code === null]);

  const apply = (c: string) => { const v = c.trim().toUpperCase(); if (v) return run(v, true); };
  const remove = () => {
    reqId.current++;
    setApplied(null); setError(null); setCode(null);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  };
  const clearStored = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };

  return { applied, error, loading, apply, remove, clearStored, setError };
}
