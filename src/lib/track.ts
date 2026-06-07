// Lightweight cookieless tracker. Stores anonymous IDs in localStorage / sessionStorage.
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

export function trackPageview(path: string) {
  if (typeof window === "undefined") return;
  // skip admin & auth from public analytics
  if (path.startsWith("/admin") || path.startsWith("/auth")) return;
  if (path === lastPath) return;
  lastPath = path;

  const params = new URLSearchParams(window.location.search);
  const body = {
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    path,
    referrer: document.referrer || null,
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
    screen_w: window.innerWidth,
  };

  const url = "/api/public/track";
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
