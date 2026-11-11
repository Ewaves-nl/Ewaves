import { describe, it } from "node:test";
import assert from "node:assert";
const expect = (v: unknown) => ({ toBe: (x: unknown) => assert.strictEqual(v, x), toEqual: (x: unknown) => assert.deepStrictEqual(v, x) });
import { computeDiscount, type DiscountCodeRow } from "./discount-calc";

const base: DiscountCodeRow = { code: "T", discount_type: "percentage", discount_value: 10, is_active: true, valid_from: null, valid_until: null, minimum_order: 0, max_uses: null, uses: 0, max_uses_per_customer: null, applies_to: [] };
const cart = [{ scope: "e-crosser" as const, lineTotal: 4999 }, { scope: "onderdeel" as const, lineTotal: 49.95 }];

describe("discount rules", () => {
  it("10% over the subtotal, rounded to cents", () => { const r = computeDiscount(base, cart); expect(r.ok && r.amount).toBe(504.9); });
  it("fixed € 25", () => { const r = computeDiscount({ ...base, discount_type: "fixed", discount_value: 25 }, cart); expect(r.ok && r.amount).toBe(25); });
  it("fixed never above subtotal", () => { const r = computeDiscount({ ...base, discount_type: "fixed", discount_value: 100 }, [{ scope: "onderdeel", lineTotal: 30 }]); expect(r.ok && r.amount).toBe(30); });
  it("unknown code", () => expect(computeDiscount(null, cart)).toEqual({ ok: false, error: "Deze kortingscode bestaat niet" }));
  it("expired", () => { const r = computeDiscount({ ...base, valid_until: "2020-01-01T00:00:00Z" }, cart); expect(!r.ok && r.error).toBe("Deze kortingscode is verlopen"); });
  it("minimum order", () => { const r = computeDiscount({ ...base, minimum_order: 10000 }, cart); expect(!r.ok && r.error).toBe("Minimale bestelwaarde voor deze code is € 10.000,00"); });
  it("max uses", () => { const r = computeDiscount({ ...base, max_uses: 1, uses: 1 }, cart); expect(!r.ok && r.error).toBe("Deze kortingscode is al maximaal gebruikt"); });
  it("max per customer", () => { const r = computeDiscount({ ...base, max_uses_per_customer: 1 }, cart, { customerUses: 1 }); expect(!r.ok && r.error).toBe("Deze kortingscode is al maximaal gebruikt"); });
  it("scope: only eligible lines discounted", () => { const r = computeDiscount({ ...base, applies_to: ["onderdeel"] }, cart); expect(r.ok && r.amount).toBe(5); });
  it("scope: no eligible products", () => { const r = computeDiscount({ ...base, applies_to: ["tuning"] }, cart); expect(!r.ok && r.error).toBe("Deze code is niet geldig voor de producten in je winkelwagen"); });
});
