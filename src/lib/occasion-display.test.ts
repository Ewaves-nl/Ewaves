import { expect, test } from "bun:test";
import type { Product } from "./products";
import { occasionSpecs, sortOccasions } from "./occasion-display";

const product = (slug: string, status: Product["status"]): Product => ({ slug, status, name: slug, brand: "Altis", price: 1000, category: "instap", shortDescription: "" });
test("sold occasions are last while preserving original order and every item", () => {
  const items = [product("sold-first", "sold-out"), product("available", "available"), product("sale", "sale"), product("sold-last", "sold-out")];
  expect(sortOccasions(items).map((p) => p.slug)).toEqual(["available", "sale", "sold-first", "sold-last"]);
  expect(items[0].slug).toBe("sold-first");
});
test("occasion specs use supplied year and hours without inventing missing values", () => {
  const p = { ...product("demo", "available"), specs: [{ label: "Bouwjaar", value: "2024" }, { label: "Gebruiksuren", value: "18 uur" }], power: "12 kW" };
  expect(occasionSpecs(p)).toEqual([{ label: "Bouwjaar", value: "2024" }, { label: "Gebruiksuren", value: "18 uur" }, { label: "Vermogen", value: "12 kW" }]);
  expect(occasionSpecs(product("empty", "available")).map((s) => s.value)).toEqual([undefined, undefined, undefined]);
});