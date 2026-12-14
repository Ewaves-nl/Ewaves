import { trackEvent } from "./track";

/** Rampify: cookieless visitor statistics and conversions (outside the cookie banner, see the privacy page). */
export const RAMPIFY_SITE_ID = "ec66ece9-b642-4501-97b9-fc228c5e278c";
export const RAMPIFY_SRC = "https://www.rampify.dev/tracker.js";
/** Queues conversion calls made before the tracker has loaded (from the Rampify docs). */
export const RAMPIFY_STUB =
  "window.rampify=window.rampify||{q:[]};['trackConversion','ready'].forEach(function(m){window.rampify[m]=window.rampify[m]||function(){(window.rampify.q=window.rampify.q||[]).push([m,arguments]);};});window.rampify.decorateUrl=window.rampify.decorateUrl||function(u){return u;};";

export type ConversionLabel = "contact_form" | "booking_visit" | "contact_whatsapp" | "contact_phone" | "contact_callback" | "purchase_order";

/** No tracker on admin and sign-in pages. */
export const isUntrackedPath = (path: string) => /^\/(admin|auth)(\/|$)/.test(path);

/** Conversion for a clicked link: phone links and WhatsApp links. */
export function linkConversion(href: string | null | undefined): ConversionLabel | undefined {
  const h = (href ?? "").trim().toLowerCase();
  if (h.startsWith("tel:")) return "contact_phone";
  if (/^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\//.test(h) || h.startsWith("whatsapp:")) return "contact_whatsapp";
  return undefined;
}

/** A contact message about a test ride is a planned visit; everything else is a contact request. */
export function contactConversion(topic: string): ConversionLabel {
  return topic === "Proefrit" ? "booking_visit" : "contact_form";
}

export function trackConversion(label: ConversionLabel) {
  if (typeof window === "undefined" || isUntrackedPath(window.location.pathname)) return;
  // Leads also go to our own statistics (only with analytics permission), so the admin sees which pages bring in customers.
  if (label !== "purchase_order") void trackEvent("lead", { meta: { label } }).catch(() => {});
  try {
    (window as unknown as { rampify?: { trackConversion?: (o: { label: string }) => void } }).rampify?.trackConversion?.({ label });
  } catch { /* statistics must never break the page */ }
}
