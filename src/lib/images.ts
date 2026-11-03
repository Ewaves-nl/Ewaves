import falconPro from "@/assets/79bike-falcon-pro.png.asset.json";
import onderdelenCover from "@/assets/onderdelen-cover.png.asset.json";
import accessoiresCover from "@/assets/accessoires-cover.png.asset.json";
import occasionsCover from "@/assets/occasions-cover.webp.asset.json";
import type { Brand } from "./products";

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
};

// Per-product overrides (echte productfotografie)
export const productImage: Record<string, string> = {
  "79bike-falcon-pro": falconPro.url,
};

export function getProductImage(slug: string, brand: Brand | string): string {
  return productImage[slug] ?? brandImage[brand as Brand] ?? "";
}

const STORAGE_PUBLIC_RE = /^(https?:\/\/[^/]+)\/storage\/v1\/object\/public\/([^/]+)\/([^?#]+)/;

/** Resized Supabase storage rendition; non-storage URLs are returned unchanged. */
export function storageImg(url: string | undefined | null, width: number, quality = 75): string {
  if (!url) return "";
  const m = url.match(STORAGE_PUBLIC_RE);
  if (!m) return url;
  return `${m[1]}/storage/v1/render/image/public/${m[2]}/${m[3]}?width=${width}&quality=${quality}&resize=contain`;
}

export function storageSrcSet(url: string | undefined | null, widths: number[] = [400, 800, 1200, 1600]): string | undefined {
  if (!url || !STORAGE_PUBLIC_RE.test(url)) return undefined;
  return widths.map((w) => `${storageImg(url, w)} ${w}w`).join(", ");
}
