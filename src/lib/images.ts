import falconPro from "@/assets/79bike-falcon-pro.png.asset.json";
import onderdelenCover from "@/assets/onderdelen-cover.png.asset.json";
import accessoiresCover from "@/assets/accessoires-cover.png.asset.json";
import occasionsCover from "@/assets/occasions-cover.webp.asset.json";
import type { Brand } from "./products";
import staticVariants from "./static-image-variants.json";

// Geen AI-gegenereerde stockfoto's meer — alleen echte productfoto's blijven.
export const images: Record<string, string | undefined> = {
  hero: undefined,
  workshop: undefined,
  showroom: undefined,
  accessoires: accessoiresCover.url,
  onderdelen: onderdelenCover.url,
  occasions: occasionsCover.url,
};

export const brandImage: Record<Brand, string | undefined> = {
  "Sur-Ron": undefined,
  Talaria: undefined,
  "E-Ride Pro": undefined,
  "79Bike": falconPro.url,
  Altis: undefined,
  Ventus: undefined,
  Stark: undefined,
  Apexx: undefined,
};

// Per-product overrides (echte productfotografie)
export const productImage: Record<string, string> = {
  "79bike-falcon-pro": falconPro.url,
};

export function getProductImage(slug: string, brand: Brand | string): string {
  return productImage[slug] ?? brandImage[brand as Brand] ?? "";
}

const STORAGE_PUBLIC_RE = /^(https?:\/\/[^/]+)\/storage\/v1\/object\/public\/([^/]+)\/([^?#]+)/;
const SHOPIFY_RE = /^https?:\/\/cdn\.shopify\.com\//i;
const STATIC_VARIANTS = staticVariants as Record<string, { w: number; h: number; variants: { w: number; url: string }[] }>;

function staticVariant(url: string, width: number): string | undefined {
  const entry = STATIC_VARIANTS[url];
  if (!entry) return undefined;
  return (entry.variants.find((v) => v.w >= width) ?? entry.variants[entry.variants.length - 1]).url;
}

/** True when the URL can be served in multiple widths. */
export function isResizable(url: string | undefined | null): boolean {
  return !!url && (STORAGE_PUBLIC_RE.test(url) || SHOPIFY_RE.test(url) || url in STATIC_VARIANTS);
}

/** Resized rendition (storage render endpoint, Shopify width param, or pre-built WebP variant); other URLs unchanged. */
export function storageImg(url: string | undefined | null, width: number, quality = 75): string {
  if (!url) return "";
  const m = url.match(STORAGE_PUBLIC_RE);
  if (m) return `${m[1]}/storage/v1/render/image/public/${m[2]}/${m[3]}?width=${width}&quality=${quality}&resize=contain`;
  if (SHOPIFY_RE.test(url)) {
    const u = new URL(url);
    u.searchParams.set("width", String(width));
    return u.toString();
  }
  return staticVariant(url, width) ?? url;
}

export function storageSrcSet(url: string | undefined | null, widths: number[] = [400, 800, 1200, 1600]): string | undefined {
  if (!url || !isResizable(url)) return undefined;
  const entry = STATIC_VARIANTS[url];
  if (entry) return entry.variants.map((v) => `${v.url} ${v.w}w`).join(", ");
  return widths.map((w) => `${storageImg(url, w)} ${w}w`).join(", ");
}

/** Intrinsic size of a bundled image, for width/height attributes. */
export function staticImageSize(url: string): { width: number; height: number } | undefined {
  const e = STATIC_VARIANTS[url];
  return e ? { width: e.w, height: e.h } : undefined;
}
