import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIp, rateLimitKey } from "./rate-limit.server";

test("uses Vercel's IP headers and ignores a spoofed cf-connecting-ip", () => {
  const h = new Headers({
    "cf-connecting-ip": "6.6.6.6",
    "x-real-ip": "1.2.3.4",
    "x-forwarded-for": "1.2.3.4, 10.0.0.1",
  });
  assert.equal(clientIp(h), "1.2.3.4");
  assert.equal(clientIp(new Headers({ "cf-connecting-ip": "6.6.6.6" })), "unknown");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" })), "9.9.9.9");
});

test("keys hash the IP and stay short", () => {
  const k = rateLimitKey("contact", "1.2.3.4");
  assert.ok(k.startsWith("contact:"));
  assert.ok(!k.includes("1.2.3.4"));
  assert.ok(k.length <= 60);
  assert.notEqual(k, rateLimitKey("contact", "1.2.3.5"));
});
