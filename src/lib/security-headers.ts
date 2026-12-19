/**
 * Browser protections on every page and API answer. The CSP only uses directives that cannot
 * block the shop's own or third-party scripts (Mollie, Supabase, analytics): no framing by other
 * sites, no plugins, no <base> hijacking, and every http:// sub-resource is upgraded to https.
 * HSTS (2 years, preload) is added by Vercel itself.
 */
const SECURITY_HEADERS: Record<string, string> = {
  "x-frame-options": "SAMEORIGIN",
  "content-security-policy": "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; upgrade-insecure-requests",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), usb=(), serial=(), bluetooth=(), browsing-topics=(), interest-cohort=()",
  "cross-origin-opener-policy": "same-origin-allow-popups",
  "x-permitted-cross-domain-policies": "none",
};

/** Request bodies larger than this are refused before any handler or validator runs. */
export const MAX_BODY_BYTES = 1_000_000;

/** Adds the browser protections every page and API answer should carry; a header that is already set wins. */
export function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(name)) headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** 413 for a request whose declared body is too large, so oversized input never reaches validation. */
export function rejectOversizedBody(request: Request): Response | null {
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") return null;
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
    return new Response("Payload too large", { status: 413, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  return null;
}
