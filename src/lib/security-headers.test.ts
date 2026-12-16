import { test } from "node:test";
import assert from "node:assert/strict";
import { withSecurityHeaders } from "./security-headers";

test("adds protections and keeps status, body and cookies", async () => {
  const h = new Headers({ "content-type": "text/plain" });
  h.append("set-cookie", "a=1"); h.append("set-cookie", "b=2");
  const r = withSecurityHeaders(new Response("hoi", { status: 404, headers: h }));
  assert.equal(r.status, 404);
  assert.equal(r.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(r.headers.getSetCookie(), ["a=1", "b=2"]);
  assert.equal(await r.text(), "hoi");
});

test("works for answers without a body and redirects", () => {
  assert.equal(withSecurityHeaders(new Response(null, { status: 204 })).status, 204);
  const r = withSecurityHeaders(new Response(null, { status: 301, headers: { location: "/x" } }));
  assert.equal(r.headers.get("location"), "/x");
});
