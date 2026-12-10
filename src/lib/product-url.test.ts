import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { blogModels, productPath } from "./product-url";

const models = [
  { slug: "talaria-sting-mx5", name: "Talaria Sting MX5" },
  { slug: "79bike-falcon-pro", name: "79Bike Falcon Pro" },
  { slug: "e-ride-pro-3-0-road-legal", name: "E-Ride Pro 3.0" },
  { slug: "e-ride-pro-4-0-short-seat-road-legal", name: "E-Ride Pro 4.0" },
  { slug: "sur-ron-hyper-bee", name: "Sur-Ron Hyper Bee" },
  { slug: "surron-ultra-bee-hp-2025", name: "Sur-Ron Ultra Bee HP 2025" },
];
const slugs = (list: { slug: string }[]) => list.map((m) => m.slug);

describe("productPath", () => {
  test("keeps e-crossers and occasions under /e-crossers", () => {
    assert.equal(productPath("altis-sigma", "e-crosser"), "/e-crossers/altis-sigma");
    assert.equal(productPath("talaria-komodo-occasion", "occasion"), "/e-crossers/talaria-komodo-occasion");
  });
  test("sends every other product type to /onderdeel", () => {
    assert.equal(productPath("79bike-hat", "onderdeel"), "/onderdeel/79bike-hat");
    assert.equal(productPath("x", "accessoire"), "/onderdeel/x");
  });
});

describe("blogModels", () => {
  test("links an article to the model named in its title", () => {
    assert.deepEqual(slugs(blogModels("talaria-sting-mx5-vs-mx4", "Talaria Sting MX5 vs MX4 — wat is verbeterd?", models)), ["talaria-sting-mx5"]);
    assert.deepEqual(slugs(blogModels("x", "79Bike Falcon Pro vs Sur-Ron Light Bee", models)), ["79bike-falcon-pro"]);
  });
  test("links nothing for a general article", () => {
    assert.deepEqual(blogModels("e-crosser-laden-tips", "E-crosser accu laden — alles wat je moet weten", models), []);
  });
  test("uses the override list for shorthand titles", () => {
    assert.deepEqual(slugs(blogModels("e-ride-pro-4-0-vs-3-0", "E-Ride Pro 4.0 vs 3.0", models)), ["e-ride-pro-4-0-short-seat-road-legal", "e-ride-pro-3-0-road-legal"]);
  });
});
