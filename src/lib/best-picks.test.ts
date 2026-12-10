import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { bestPicks } from "./best-picks";
import type { Product } from "./products";

const p = (slug: string, price: number, category: Product["category"], street: string, extra: Partial<Product> = {}): Product =>
  ({ slug, name: slug, brand: "X", price, status: "available", category, street, shortDescription: "", ...extra });

const products = [
  p("cheap-offroad", 2999, "instap", "offroad"),
  p("l1e-instap", 4499, "instap", "L1E"),
  p("sold-instap", 1000, "instap", "L1E", { status: "sold-out" }),
  p("occasion", 500, "instap", "L3E", { productType: "occasion" }),
  p("l3e-mid", 6999, "gevorderd", "L3E"),
  p("both-mid", 5999, "gevorderd", "L1e", { specs: [{ label: "Kenteken", value: "L1e of L3e" }] }),
  p("top", 8999, "high-end", "L3E"),
];
const pick = (key: string) => bestPicks(products).find((x) => x.key === key);

describe("bestPicks", () => {
  test("picks the lowest-priced available new model per category", () => {
    assert.equal(pick("instap")?.winner.slug, "cheap-offroad");
    assert.equal(pick("gevorderd")?.winner.slug, "both-mid");
    assert.equal(pick("high-end")?.winner.slug, "top");
  });
  test("plate groups follow the registration helper", () => {
    assert.equal(pick("l1e")?.winner.slug, "l1e-instap");
    assert.equal(pick("l3e")?.winner.slug, "both-mid");
    assert.deepEqual(pick("l3e")?.others.map((x) => x.slug), ["l3e-mid", "top"]);
  });
  test("never picks sold-out models or occasions", () => {
    assert.equal(pick("budget")?.winner.slug, "cheap-offroad");
    assert.ok(!bestPicks(products).some((x) => [x.winner, ...x.others].some((m) => m.slug === "sold-instap" || m.slug === "occasion")));
  });
});
