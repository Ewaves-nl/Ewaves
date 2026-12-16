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

/** 79Bike Falcon Pro (Kenshi Black - Purple), studio photo in product storage with pre-built variants. */
export const FALCON_PRO_PHOTO = "https://ueqyqmoyxsymrahasbew.supabase.co/storage/v1/object/public/product-images/8aca2c42-c9ea-4ea9-aa46-41bf0c613961.png";
/** 79Bike Falcon Pro seen from the front, used on the home page entry-level card. */
export const FALCON_PRO_FRONT = "https://ueqyqmoyxsymrahasbew.supabase.co/storage/v1/object/public/product-images/069f3aca-6f0a-4d0e-9691-55493cca5de6.png";

/** E-Ride Pro 3.0 side view, for the "gevorderd" category card. */
export const ERIDE_30_PHOTO = "https://ueqyqmoyxsymrahasbew.supabase.co/storage/v1/object/public/product-images/e-ride-pro/e-ride-pro-3-0-road-legal/IMG_4935.webp";
/** Altis Omega, for the "high-end" category card. */
export const ALTIS_OMEGA_PHOTO = "https://ueqyqmoyxsymrahasbew.supabase.co/storage/v1/object/public/product-images/f5dac5e1-fc69-49a5-a24d-c972801cccdf.png";

export const brandImage: Record<Brand, string | undefined> = {
  "Sur-Ron": undefined,
  Talaria: undefined,
  "E-Ride Pro": undefined,
  "79Bike": FALCON_PRO_PHOTO,
  Altis: undefined,
  Ventus: undefined,
  Stark: undefined,
  Apexx: undefined,
};

// Per-product overrides (echte productfotografie)
export const productImage: Record<string, string> = {
  "79bike-falcon-pro": FALCON_PRO_PHOTO,
};

export function getProductImage(slug: string, brand: Brand | string): string {
  return productImage[slug] ?? brandImage[brand as Brand] ?? "";
}

const STORAGE_PUBLIC_RE = /^(https?:\/\/[^/]+)\/storage\/v1\/object\/public\/([^/]+)\/([^?#]+)/;
const SHOPIFY_RE = /^https?:\/\/cdn\.shopify\.com\//i;
const UPLOAD_SIZE_RE = /_(\d{2,5})x(\d{2,5})\.[a-z0-9]+(?:[?#]|$)/i;
type Variant = { w: number; url: string; avif?: string };
const STATIC_VARIANTS = staticVariants as Record<string, { w: number; h: number; variants: Variant[] }>;
/**
 * Supabase image transformations (the /render/image endpoint) need a paid Supabase plan. Set
 * VITE_SUPABASE_IMAGE_TRANSFORMS=false where the project has none: storage photos are then served from
 * their pre-built variants in public/media (static-image-variants.json) or as the original file.
 */
const STORAGE_RENDER = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SUPABASE_IMAGE_TRANSFORMS !== "false";

// TODO: hero-bg-bike en hero-varg zijn maar 1080 px breed. Voor een scherpe full-width hero op 4K is een
// origineel van minimaal 2560 px breed nodig (nieuwe foto aanleveren; niet upscalen). Daarna
// `python3 scripts/build-image-variants.py` draaien om de grotere varianten te maken.

/** Widths for full-width images (hero, product gallery, blog cover on the article, backdrop). */
export const FULL_WIDTHS = [400, 640, 828, 1080, 1280, 1600, 1920, 2560, 3840];
/** Widths for cards and other images that never fill the screen. */
export const CARD_WIDTHS = [400, 640, 828, 1080, 1280];
/** Widths for thumbnails. */
export const THUMB_WIDTHS = [120, 240, 400];
/** The storage render endpoint never returns more than this many pixels wide. */
const STORAGE_MAX_WIDTH = 3000;

/** `sizes` per layout, matching the real rendered width at each breakpoint. */
export const SIZES = {
  /** .ec-model-grid: 4 / 3 / 2 / 1 columns. */
  modelCard: "(min-width:1800px) 420px, (min-width:1600px) 500px, (min-width:1024px) 31vw, (min-width:640px) 47vw, 92vw",
  /** .parts-grid: 4 / 3 / 2 columns. */
  partCard: "(min-width:1600px) 365px, (min-width:1440px) 23vw, (min-width:1024px) 31vw, 46vw",
  /** Home swipe rows: 3 / 2 columns, 82% wide on phones. */
  homeCard: "(min-width:1600px) 500px, (min-width:1024px) 31vw, (min-width:640px) 47vw, 82vw",
  /** Home swipe row with 5 columns on wide screens. */
  homeCard5: "(min-width:1600px) 290px, (min-width:1280px) 19vw, (min-width:1024px) 31vw, (min-width:640px) 47vw, 82vw",
  /** Product detail stage: 1.2fr of a 1600px container, full width below 1024px. */
  detailStage: "(min-width:1680px) 800px, (min-width:1024px) 52vw, 100vw",
  /** Blog article cover: 760px column. */
  article: "(min-width:800px) 760px, 100vw",
  /** EcBackdrop: at most 1100px wide. */
  backdrop: "(min-width:1100px) 1100px, 100vw",
  /** Side media in a page hero (about 45% of the container). */
  heroSide: "(min-width:1680px) 700px, (min-width:1024px) 45vw, 100vw",
} as const;

const defaultQuality = (width: number) => (width <= 1280 ? 75 : 70);

/** True when the URL can be served in multiple widths. */
export function isResizable(url: string | undefined | null): boolean {
  return !!url && ((STORAGE_RENDER && STORAGE_PUBLIC_RE.test(url)) || SHOPIFY_RE.test(url) || url in STATIC_VARIANTS);
}

/** Intrinsic size when known: bundled images, and admin uploads that carry `_<w>x<h>` in their file name. */
export function knownImageSize(url: string | undefined | null): { width: number; height: number } | undefined {
  if (!url) return undefined;
  const e = STATIC_VARIANTS[url];
  if (e) return { width: e.w, height: e.h };
  const m = url.match(UPLOAD_SIZE_RE);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : undefined;
}

/** Intrinsic size of a bundled image, for width/height attributes. */
export function staticImageSize(url: string): { width: number; height: number } | undefined {
  const e = STATIC_VARIANTS[url];
  return e ? { width: e.w, height: e.h } : undefined;
}

/** Never offer a width above the original: the list ends at the original width when that is smaller. */
export function clampWidths(widths: number[], originalWidth?: number): number[] {
  if (!originalWidth || originalWidth >= Math.max(...widths)) return widths;
  return [...widths.filter((w) => w < originalWidth), originalWidth];
}

function staticVariant(url: string, width: number): string | undefined {
  const entry = STATIC_VARIANTS[url];
  if (!entry) return undefined;
  return (entry.variants.find((v) => v.w >= width) ?? entry.variants[entry.variants.length - 1])?.url;
}

/** Resized rendition (storage render endpoint, Shopify width param, or pre-built WebP variant); other URLs unchanged. */
export function storageImg(url: string | undefined | null, width: number, quality = defaultQuality(width)): string {
  if (!url) return "";
  const pre = staticVariant(url, width);
  if (pre) return pre;
  const m = url.match(STORAGE_PUBLIC_RE);
  if (m && !STORAGE_RENDER) return url;
  if (m) return `${m[1]}/storage/v1/render/image/public/${m[2]}/${m[3]}?width=${Math.min(width, STORAGE_MAX_WIDTH)}&quality=${quality}&resize=contain`;
  if (SHOPIFY_RE.test(url)) {
    const u = new URL(url);
    u.searchParams.set("width", String(width));
    return u.toString();
  }
  return url;
}

/**
 * srcset for a resizable image. Pass CARD_WIDTHS/THUMB_WIDTHS for small spots; the default list reaches 4K.
 * The list is cut off at the original width when it is known (bundled images, sized uploads, or `originalWidth`).
 */
export function storageSrcSet(url: string | undefined | null, widths: number[] = FULL_WIDTHS, originalWidth?: number): string | undefined {
  if (!url || !isResizable(url)) return undefined;
  const entry = STATIC_VARIANTS[url];
  if (entry) return entry.variants.map((v) => `${v.url} ${v.w}w`).join(", ");
  const storage = STORAGE_PUBLIC_RE.test(url);
  const list = clampWidths(widths, originalWidth ?? knownImageSize(url)?.width).map((w) => (storage ? Math.min(w, STORAGE_MAX_WIDTH) : w));
  return Array.from(new Set(list)).map((w) => `${storageImg(url, w)} ${w}w`).join(", ");
}

/** AVIF and WebP srcsets of a bundled image, for <picture> sources. */
export function staticSources(url: string | undefined | null): { avif?: string; webp: string } | undefined {
  const entry = url ? STATIC_VARIANTS[url] : undefined;
  if (!entry) return undefined;
  const avif = entry.variants.filter((v) => v.avif).map((v) => `${v.avif} ${v.w}w`).join(", ");
  return { ...(avif ? { avif } : {}), webp: entry.variants.map((v) => `${v.url} ${v.w}w`).join(", ") };
}

/** <link rel="preload"> for a bundled hero image; `sizes` must equal the sizes of the <img> it preloads. */
export function heroPreloadLink(url: string, sizes = "100vw") {
  const s = staticSources(url);
  if (!s) return undefined;
  return { rel: "preload", as: "image", imageSrcSet: s.avif ?? s.webp, imageSizes: sizes, type: s.avif ? "image/avif" : "image/webp", fetchPriority: "high" } as const;
}
