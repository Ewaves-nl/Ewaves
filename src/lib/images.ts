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
  "79bike-falcon-pro-l1e": falconPro.url,
};

export function getProductImage(slug: string, brand: Brand | string): string {
  return productImage[slug] ?? brandImage[brand as Brand] ?? "";
}
