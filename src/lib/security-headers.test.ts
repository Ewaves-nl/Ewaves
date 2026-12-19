import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_BODY_BYTES, rejectOversizedBody, withSecurityHeaders } from "./security-headers";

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

test("adds CSP hardening, permissions policy and refuses oversized bodies", () => {
  const r = withSecurityHeaders(new Response("x"));
  const csp = r.headers.get("content-security-policy") ?? "";
  for (const d of ["frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "upgrade-insecure-requests"]) assert.ok(csp.includes(d), d);
  assert.ok((r.headers.get("permissions-policy") ?? "").includes("camera=()"));
  const big = new Request("https://ewaves.nl/_serverFn/x", { method: "POST", headers: { "content-length": String(MAX_BODY_BYTES + 1) } });
  assert.equal(rejectOversizedBody(big)?.status, 413);
  const ok = new Request("https://ewaves.nl/_serverFn/x", { method: "POST", headers: { "content-length": "500" } });
  assert.equal(rejectOversizedBody(ok), null);
  assert.equal(rejectOversizedBody(new Request("https://ewaves.nl/")), null);
});
