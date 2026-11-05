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
});
