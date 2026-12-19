import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeBlogHtml } from "./blog-html";

test("removes scripts, handlers and javascript links, keeps normal markup", () => {
  const out = sanitizeBlogHtml(
    `<h2>Titel</h2><p onclick="x()">Tekst <a href="javascript:alert(1)">a</a> <a href="/e-crossers" target="_blank">b</a></p><script>alert(1)</script><img src="https://x.nl/a.webp" onerror="x()" alt="a"><iframe src="https://evil"></iframe>`,
  );
  assert.ok(out.includes("<h2>Titel</h2>"));
  assert.ok(!out.includes("script"));
  assert.ok(!out.includes("onclick") && !out.includes("onerror"));
  assert.ok(!out.includes("javascript:"));
  assert.ok(!out.includes("iframe"));
  assert.ok(out.includes('href="/e-crossers"') && out.includes('rel="noopener noreferrer"'));
  assert.ok(out.includes('<img src="https://x.nl/a.webp" alt="a" />'));
  assert.equal(sanitizeBlogHtml(null), "");
});
