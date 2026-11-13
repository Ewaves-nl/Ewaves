import { test as it, describe } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { blogTitle, truncateWords } from "./seo-text";

describe("truncateWords", () => {
  it("keeps short text unchanged", () => strictEqual(truncateWords("Korte tekst", 158), "Korte tekst"));
  it("cuts long text at a word boundary within 158 chars with an ellipsis", () => {
    const out = truncateWords("woord ".repeat(60), 158);
    ok(out.length <= 158);
    ok(out.endsWith("woord…"));
  });
});

describe("blogTitle", () => {
  it("appends | EWaves when within 60 chars", () => strictEqual(blogTitle("E-crosser kopen"), "E-crosser kopen | EWaves"));
  it("uses bare title when the suffix would exceed 60 chars", () => {
    const t = "Een hele lange blogtitel over elektrische crossmotoren 2026";
    strictEqual(blogTitle(t), t);
  });
  it("prefers the separate SEO title and keeps | EWaves within 60 chars", () => {
    strictEqual(blogTitle("Waar mag je rijden met een E-Ride Pro? Openbare weg, zandpaden en crossbaan", "E-Ride Pro: waar mag je rijden? Weg en crossbaan"), "E-Ride Pro: waar mag je rijden? Weg en crossbaan | EWaves");
  });
  it("never exceeds 60 chars without an SEO title", () => {
    ok(blogTitle("Waar mag je rijden met een E-Ride Pro? Openbare weg, zandpaden en crossbaan").length <= 60);
  });
});
