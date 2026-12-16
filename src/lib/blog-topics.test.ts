import { test } from "node:test";
import assert from "node:assert/strict";
import { postMatchesQuery, postMatchesTopic } from "./blog-topics";

const kenteken = { slug: "e-crosser-kenteken-l1e-l3e-uitleg", title: "L1e en L3e uitgelegd", excerpt: "Welk rijbewijs heb je nodig?" };
const review = { slug: "altis-sigma", title: "Altis Sigma: e-crosser review", excerpt: null };
const news = { slug: "nieuw-binnen", title: "Nieuw binnen", excerpt: "", category: "nieuws" };

test("topics match on title, excerpt and slug", () => {
  assert.ok(postMatchesTopic(kenteken, "kenteken"));
  assert.ok(postMatchesTopic(review, "modellen"));
  assert.ok(!postMatchesTopic(review, "kenteken"));
});

test("nieuws topic only matches the nieuws category", () => {
  assert.ok(postMatchesTopic(news, "nieuws"));
  assert.ok(!postMatchesTopic(review, "nieuws"));
});

test("search needs every word and ignores case and accents", () => {
  assert.ok(postMatchesQuery(kenteken, "RIJBEWIJS l1e"));
  assert.ok(postMatchesQuery(review, "sigma"));
  assert.ok(!postMatchesQuery(review, "sigma kenteken"));
  assert.ok(postMatchesQuery(review, "  "));
  assert.ok(postMatchesQuery({ slug: "x", title: "Café", excerpt: "" }, "cafe"));
});
