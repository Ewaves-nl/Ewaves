import { describe, expect, it } from "vitest";
import { blogTitle, truncateWords } from "./seo-text";

describe("truncateWords", () => {
  it("keeps short text unchanged", () => expect(truncateWords("Korte tekst", 158)).toBe("Korte tekst"));
  it("cuts long text at a word boundary within 158 chars with an ellipsis", () => {
    const out = truncateWords("woord ".repeat(60), 158);
    expect(out.length).toBeLessThanOrEqual(158);
    expect(out.endsWith("woord…")).toBe(true);
  });
});

describe("blogTitle", () => {
  it("appends | EWaves when within 60 chars", () => expect(blogTitle("E-crosser kopen")).toBe("E-crosser kopen | EWaves"));
  it("uses bare title when the suffix would exceed 60 chars", () => {
    const t = "Een hele lange blogtitel over elektrische crossmotoren 2026";
    expect(blogTitle(t)).toBe(t);
  });
});
