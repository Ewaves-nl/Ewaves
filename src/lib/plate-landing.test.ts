import { test } from "node:test";
import { deepStrictEqual } from "node:assert/strict";
import { plateGroups } from "./plate-landing";
import type { Product } from "./products";

const p = (slug: string, street: string | undefined, kenteken?: string, extra: Partial<Product> = {}): Product => ({
  slug, name: slug, brand: "X", price: 1, status: "available", category: "instap", shortDescription: "", street,
  specs: kenteken ? [{ label: "Kenteken", value: kenteken }] : [], ...extra,
});

test("plate landing groups models by registration class", () => {
  const list = [
    p("sting", "L1E"),
    p("komodo", "L3E"),
    p("erp-3", "L1e", "L1e (brommerkenteken, 45 km/u) of L3e (motorkenteken) — keuze bij bestelling"),
    p("falcon-gt", "OFFROAD"),
    p("lynx", undefined),
    p("used-l1e", "L1E", undefined, { isOccasion: true }),
  ];
  const { l1e, l3e, both } = plateGroups(list);
  deepStrictEqual(l1e.map((x) => x.slug), ["sting", "erp-3"]);
  deepStrictEqual(l3e.map((x) => x.slug), ["komodo", "erp-3"]);
  deepStrictEqual(both.map((x) => x.slug), ["erp-3"]);
});
