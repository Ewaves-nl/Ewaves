import hero from "@/assets/hero.jpg";
import workshop from "@/assets/workshop.jpg";
import showroom from "@/assets/showroom.jpg";
import surron from "@/assets/bike-surron.jpg";
import talaria from "@/assets/bike-talaria.jpg";
import eride from "@/assets/bike-eride.jpg";
import seventynine from "@/assets/bike-79bike.jpg";
import altis from "@/assets/bike-altis.jpg";
import ventus from "@/assets/bike-ventus.jpg";
import stark from "@/assets/bike-stark.jpg";
import accessoires from "@/assets/accessoires.jpg";
import onderdelen from "@/assets/onderdelen.jpg";
import falconPro from "@/assets/79bike-falcon-pro.png.asset.json";
import type { Brand } from "./products";

export const images = {
  hero,
  workshop,
  showroom,
  accessoires,
  onderdelen,
};

export const brandImage: Record<Brand, string> = {
  "Sur-Ron": surron,
  Talaria: talaria,
  "E-Ride Pro": eride,
  "79Bike": seventynine,
  Altis: altis,
  Ventus: ventus,
  Stark: stark,
};

// Per-product overrides (real product photography)
export const productImage: Record<string, string> = {
  "79bike-falcon-pro-l1e": falconPro.url,
};

export function getProductImage(slug: string, brand: Brand | string): string {
  return productImage[slug] ?? brandImage[brand as Brand] ?? "";
}
