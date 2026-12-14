import { test } from "node:test";
import assert from "node:assert/strict";
import { productIssues } from "./product-check";

test("flags the real data problems from the live catalogue", () => {
  const i = productIssues({ name: "Sting", price: 5399, image_url: "x", product_type: "e-crosser", power: "13.400 KW", battery: "Accu: 97.2V 35Ah", top_speed: "+ - 128 km/u", short_description: "x" });
  assert.ok(i.some((m) => m.includes("watt in plaats van kW")));
  assert.ok(i.some((m) => m.includes("label staat dubbel")));
  assert.ok(i.some((m) => m.includes('"+-"')));
});
test("a clean product has no issues", () => {
  assert.deepEqual(productIssues({ name: "OK", price: 4999, image_url: "x", product_type: "e-crosser", power: "10 kW piek", battery: "72V 40Ah", top_speed: "45 km/u", short_description: "x" }), []);
});
test("old price equal to price is flagged", () => {
  assert.ok(productIssues({ name: "UB", price: 7499, old_price: 7499, image_url: "x" }).includes("Van-prijs is niet hoger dan de prijs"));
});
