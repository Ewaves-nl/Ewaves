/**
 * Photo corrections applied when product rows are read, so they hold whether or not the database
 * rows have been cleaned up yet. Idempotent: once the rows are fixed, these rules change nothing.
 *
 * - REPLACE: a photo shown as another one (E-Ride Pro Mini R: the black-studio shots are the same
 *   pictures as the white-studio ones, which are cut out on the site).
 * - HIDE: photos too dark to cut out cleanly; the model has enough other studio photos.
 */
const ERIDE = "/product-images/e-ride-pro/";

function replace(url: string): string {
  if (url.includes(`${ERIDE}e-ride-pro-mini-r/`) && url.endsWith("-zwart.webp")) return url.replace(/-zwart\.webp$/, "-wit.webp");
  return url;
}

const HIDE = [
  `${ERIDE}e-ride-pro-4-0-short-seat-road-legal/DSC_1960.webp`,
  `${ERIDE}e-ride-pro-4-0-short-seat-road-legal/DSC_1961.webp`,
  `${ERIDE}e-ride-pro-sr-long-seat-road-legal/IMG_3970.webp`,
];

export function fixPhoto(url: string | undefined | null): string | undefined {
  return url ? replace(url) : undefined;
}

/** Main photo plus gallery: replaced, hidden ones dropped, duplicates removed (order kept). */
export function fixGallery(urls: readonly string[]): string[] {
  const out: string[] = [];
  for (const u of urls) {
    if (!u || HIDE.some((h) => u.endsWith(h))) continue;
    const r = replace(u);
    if (!out.includes(r)) out.push(r);
  }
  return out;
}
