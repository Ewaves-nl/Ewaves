import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import type { Product } from "./products";
import { occasionSpecs, sortOccasions } from "./occasion-display";

const product = (slug: string, status: Product["status"]): Product => ({ slug, status, name: slug, brand: "Altis", price: 1000, category: "instap", shortDescription: "" });
test("sold occasions are last while preserving original order and every item", () => {
  const items = [product("sold-first", "sold-out"), product("available", "available"), product("sale", "sale"), product("sold-last", "sold-out")];
  deepStrictEqual(sortOccasions(items).map((p) => p.slug), ["available", "sale", "sold-first", "sold-last"]);
  strictEqual(items[0].slug, "sold-first");
});
test("occasion specs use supplied year and hours without inventing missing values", () => {
  const p = { ...product("demo", "available"), specs: [{ label: "Bouwjaar", value: "2024" }, { label: "Gebruiksuren", value: "18 uur" }], power: "12 kW" };
  deepStrictEqual(occasionSpecs(p), [{ label: "Bouwjaar", value: "2024" }, { label: "Gebruiksuren", value: "18 uur" }, { label: "Vermogen", value: "12 kW" }]);
  deepStrictEqual(occasionSpecs(product("empty", "available")).map((s) => s.value), [undefined, undefined, undefined]);
});