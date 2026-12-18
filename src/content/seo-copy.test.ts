import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCT_SEO, productSeo } from "./product-seo";
import { BLOG_EXTRAS, blogExtra, type BlogCtx } from "./blog-extras";
import { PRODUCT_EXTRAS } from "./product-intros";
import { PART_CATEGORY_TEXTS } from "./part-category-texts";
import { LICENCES } from "@/lib/licence-rules";

const ctx: BlogCtx = {
  price: (slug) => (slug === "not-in-shop" ? null : "€ 5.399"),
  l1e: [{ slug: "79bike-falcon-pro", name: "79Bike Falcon Pro" }, { slug: "talaria-sting-mx5", name: "Talaria Sting MX5" }],
  l3e: [{ slug: "talaria-komodo", name: "Talaria Komodo" }],
  plateFee: "€ 149,99",
};

describe("search snippets in code", () => {
  test("product titles stay within 60 and descriptions within 140–160 characters, in and out of stock", () => {
    for (const slug of Object.keys(PRODUCT_SEO)) {
      for (const inStock of [true, false]) {
        const s = productSeo(slug, "€ 4.499", inStock);
        if (s.title) assert.ok(s.title.length <= 60, `${slug}: ${s.title.length}`);
        if (s.description) assert.ok(s.description.length >= 140 && s.description.length <= 160, `${slug}: ${s.description.length}`);
        assert.ok(!/\{/.test(`${s.title ?? ""}${s.description ?? ""}`));
      }
    }
  });
  test("the Falcon Pro title names the plate class, price and delivery", () => {
    assert.equal(productSeo("79bike-falcon-pro", "€ 4.499", true).title, "79Bike Falcon Pro (L1e) | € 4.499, uit voorraad | EWaves");
    assert.match(productSeo("79bike-falcon-pro", "€ 4.499", false).title ?? "", /op bestelling/);
  });
  test("blog titles stay within 60 and descriptions within 140–160 characters", () => {
    for (const [slug, e] of Object.entries(BLOG_EXTRAS)) {
      assert.ok((e.seoTitle ?? "").length <= 60, slug);
      const d = e.seoDescription ?? "";
      assert.ok(d.length >= 140 && d.length <= 160, `${slug}: ${d.length}`);
      assert.match(e.modified, /^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("blog additions", () => {
  test("every addition resolves its prices and has a visible FAQ", () => {
    for (const slug of Object.keys(BLOG_EXTRAS)) {
      const x = blogExtra(slug, ctx);
      assert.ok(x && x.faqs.length >= 3, slug);
      const all = `${x.html} ${x.faqs.map((f) => f.q + f.a).join(" ")}`;
      assert.ok(!/undefined|null|\{price|\$\{/.test(all), slug);
    }
    assert.equal(blogExtra("unknown-article", ctx), null);
  });
  test("a model that left the webshop shows 'prijs op aanvraag' instead of a stale price", () => {
    const x = blogExtra("talaria-sting-mx5-vs-mx4", { ...ctx, price: () => null });
    assert.ok(x?.html.includes("prijs op aanvraag"));
  });
  test("the age article states the RDW ages: AM 16, A1 18, A2 20, A 21", () => {
    const x = blogExtra("hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor", ctx);
    const answer = x?.faqs[0]?.a ?? "";
    for (const age of [LICENCES.AM.minAge, LICENCES.A1.minAge, LICENCES.A2.minAge, LICENCES.A.minAge]) assert.ok(answer.includes(`${age} jaar`));
    assert.deepEqual([LICENCES.AM.minAge, LICENCES.A1.minAge, LICENCES.A2.minAge, LICENCES.A.minAge], [16, 18, 20, 21]);
    assert.ok(x?.html.includes('href="/e-crossers/79bike-falcon-pro"'));
  });
});

describe("product and category additions", () => {
  test("alternatives never point at the model itself and never promise free delivery", () => {
    for (const [slug, e] of Object.entries(PRODUCT_EXTRAS)) {
      assert.ok(e.alternatives.every((a) => a.slug !== slug));
      assert.ok(!/gratis/i.test(JSON.stringify(e)));
      assert.ok(e.faqs.length >= 2);
    }
  });
  test("category texts have copy and questions and keep visits by appointment", () => {
    for (const t of Object.values(PART_CATEGORY_TEXTS)) {
      assert.ok(t.paragraphs.length >= 2 && t.faqs.length >= 2);
      assert.ok(t.paragraphs.join(" ").includes("op afspraak"));
      assert.ok(!/gratis|openingstijden/i.test(JSON.stringify(t)));
    }
  });
});
