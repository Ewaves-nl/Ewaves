import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { brandAnswer, brandPriceFaq, priceRange, HOME_ANSWER, PLATE_ANSWER } from "./answer-blocks";

const models = [
  { name: "Sur-Ron Hyper Bee", price: 3299, street: "OFFROAD", specs: [] },
  { name: "Sur-Ron Ultra Bee HP 2025", price: 7499, street: "L3E", specs: [] },
];

describe("answer blocks", () => {
  test("price range comes from the model prices", () => {
    assert.match(priceRange(models) ?? "", /^van €\s?3\.299 tot €\s?7\.499$/);
    assert.match(priceRange([models[0]!]) ?? "", /^voor €\s?3\.299$/);
    assert.equal(priceRange([]), null);
  });
  test("brand answer names dealer status, models with plate class, appointment-only and paid delivery", () => {
    const a = brandAnswer("Sur-Ron", models);
    assert.ok(a.includes("officieel Sur-Ron-dealer"));
    assert.ok(a.includes("Sur-Ron Hyper Bee (offroad) en Sur-Ron Ultra Bee HP 2025 (L3e)"));
    assert.ok(a.includes("uitsluitend op afspraak"));
    assert.ok(a.includes("kosten op aanvraag"));
    assert.ok(!/gratis/i.test(a));
  });
  test("price FAQ lists every priced model and the plate fee", () => {
    const f = brandPriceFaq("Sur-Ron", models, "€ 149,99");
    assert.ok(f?.a.includes("Sur-Ron Hyper Bee") && f.a.includes("Sur-Ron Ultra Bee HP 2025") && f.a.includes("€ 149,99"));
    assert.equal(brandPriceFaq("X", [], "€ 149,99"), null);
  });
  test("static answers never promise free delivery or fixed opening hours", () => {
    for (const t of [HOME_ANSWER, PLATE_ANSWER]) {
      assert.ok(t.includes("op afspraak"));
      assert.ok(!/gratis|openingstijden/i.test(t));
    }
  });
});
