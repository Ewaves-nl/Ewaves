import { canTrack } from "./consent";

// Own analytics may create visitor/session IDs only after permission allows tracking.
const VKEY = "ew_vid";
const SKEY = "ew_sid";

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getVisitorId(): string {
  try {
    let v = localStorage.getItem(VKEY);
    if (!v) { v = uid(); localStorage.setItem(VKEY, v); }
    return v;
  } catch {
    return uid();
  }
}

function getSessionId(): string {
  try {
    let s = sessionStorage.getItem(SKEY);
    if (!s) { s = uid(); sessionStorage.setItem(SKEY, s); }
    return s;
  } catch {
    return uid();
  }
}

let lastPath: string | null = null;

function send(url: string, body: unknown) {
  try {
    const blob = new Blob([JSON.stringify(body)], { type: "application/json" });
    if (navigator.sendBeacon && navigator.sendBeacon(url, blob)) return;
  } catch { /* fall through */ }
  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

export async function trackPageview(path: string) {
  if (typeof window === "undefined") return;
  if (path.startsWith("/admin") || path.startsWith("/auth")) return;
  if (!(await canTrack("analytics"))) return;
  if (window.location.pathname !== path) return;
  if (path === lastPath) return;
  lastPath = path;

  const params = new URLSearchParams(window.location.search);
  send("/api/public/track", {
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    path,
    referrer: document.referrer || null,
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
    screen_w: window.innerWidth,
  });
}

export type TrackEventType =
  | "product_view"
  | "add_to_cart"
  | "checkout_start"
  | "checkout_complete"
  | "checkout_redirect_payment"
  | "purchase"
  | "checkout_error"
  | "checkout_fallback"
  | "callback_request"
  | "lead";

export async function trackEvent(
  event_type: TrackEventType,
  opts?: { path?: string; product_slug?: string; value?: number; meta?: Record<string, unknown> },
) {
  if (typeof window === "undefined") return;
  const path = opts?.path ?? window.location.pathname;
  if (path.startsWith("/admin") || path.startsWith("/auth")) return;
  if (!(await canTrack("analytics"))) return;
  send("/api/public/track-event", {
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    event_type,
    path,
    product_slug: opts?.product_slug ?? null,
    value: opts?.value ?? null,
    meta: opts?.meta ?? null,
  });
}
