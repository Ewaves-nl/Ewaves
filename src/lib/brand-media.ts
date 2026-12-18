import type { Product } from "./products";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";
import altisSigma from "@/assets/altis-sigma.mp4.asset.json";
import { isHostedMedia } from "./media-available";

/** Brand page paths → brand name as stored on products. */
export const BRAND_BY_PATH: Record<string, string> = {
  talaria: "Talaria",
  "sur-ron": "Sur-Ron",
  "79bike": "79Bike",
  "e-ride-pro": "E-Ride Pro",
  apexx: "Apexx",
  altis: "Altis",
};

export function brandFromPath(path?: string): string | undefined {
  if (!path) return undefined;
  return BRAND_BY_PATH[path.replace(/^\/+|\/+$/g, "").toLowerCase()];
}

export type BrandVideo = { src: string; label: string };

/** Existing brand videos in the asset library, keyed by lowercase brand name. */
const ALL_BRAND_VIDEOS: Record<string, BrandVideo[]> = {
  talaria: [
    { src: talariaSting.url, label: "Video Talaria Sting" },
    { src: talariaKomodo.url, label: "Video Talaria Komodo" },
  ],
  "79bike": [{ src: bike79Falcon.url, label: "Video 79Bike Falcon" }],
  altis: [{ src: altisSigma.url, label: "Video Altis Sigma" }],
};

/** Only videos that actually load on this host (see media-available.ts). */
export const BRAND_VIDEOS: Record<string, BrandVideo[]> = Object.fromEntries(
  Object.entries(ALL_BRAND_VIDEOS).map(([k, list]) => [k, list.filter((v) => isHostedMedia(v.src))]),
);

const same = (a: unknown, b: string) => String(a ?? "").toLowerCase() === b.toLowerCase();
export const isNewModel = (p: Product) => !p.isOccasion && p.productType !== "occasion";

/** New models of a brand, featured first, then by price (high → low). */
export function brandModels(products: Product[], brand: string): Product[] {
  return products
    .filter((p) => same(p.brand, brand) && isNewModel(p))
    .sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured) || b.price - a.price);
}

/** Flagship photo model: a featured new model, else the most expensive new model, else any model with a photo. */
export function pickFlagship(products: Product[], brand: string): Product | undefined {
  const withPhoto = products.filter((p) => same(p.brand, brand) && p.imageUrl);
  const fresh = withPhoto.filter(isNewModel);
  const pool = fresh.length ? fresh : withPhoto;
  return [...pool].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured) || b.price - a.price)[0];
}

/** The exact compared model when we carry it (new before occasion), otherwise the brand flagship. */
export function pickModel(products: Product[], name: string, brand: string): Product | undefined {
  const exact = products.filter((p) => same(p.name, name) && p.imageUrl).sort((a, b) => Number(isNewModel(b)) - Number(isNewModel(a)))[0];
  return exact ?? pickFlagship(products, brand);
}

/** Extra gallery photos (not the main card photo) of a brand's models, alternating between models. */
export function brandGallery(products: Product[], brand: string, max = 8): string[] {
  // Occasion listings often re-use the photos of the new model (uploaded again), so they only fill in when no new model has a gallery.
  const ofBrand = products.filter((p) => same(p.brand, brand) && (p.gallery ?? []).length > 0);
  const fresh = ofBrand.filter(isNewModel);
  const lists = (fresh.length ? fresh : ofBrand).map((p) => (p.gallery ?? []).filter((u) => u && u !== p.imageUrl));
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; out.length < max && lists.some((l) => l.length > i); i++) {
    for (const l of lists) {
      const u = l[i];
      if (u && !seen.has(u) && out.length < max) { seen.add(u); out.push(u); }
    }
  }
  return out;
}

/**
 * Model pages that get the most Google clicks (Search Console, Nov-Dec 2026), in order.
 * They lead the popular lists so the pages searchers want are linked most prominently.
 * Only models that are visible, new and not sold out are shown; update when Search Console changes.
 */
export const SEARCH_TOP_SLUGS = [
  "altis-sigma",
  "79bike-falcon-pro",
  "e-ride-pro-4-0-short-seat-road-legal",
  "altis-omega",
  "e-ride-pro-2-0-se-road-legal",
] as const;

/** Unique by name (new beats occasion), most-searched models first, then featured, brands interleaved. */
export function popularProducts(products: Product[], max = 8): Product[] {
  const byName = new Map<string, Product>();
  for (const p of products) {
    const cur = byName.get(p.name);
    if (!cur || (!isNewModel(cur) && isNewModel(p))) byName.set(p.name, p);
  }
  const all = [...byName.values()];
  const pinned = SEARCH_TOP_SLUGS
    .map((slug) => all.find((p) => p.slug === slug && isNewModel(p) && p.status !== "sold-out"))
    .filter((p): p is Product => !!p)
    .slice(0, max);
  const unique = all.filter((p) => !pinned.includes(p)).sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured));
  const buckets = new Map<string, Product[]>();
  for (const p of unique) buckets.set(String(p.brand), [...(buckets.get(String(p.brand)) ?? []), p]);
  const out: Product[] = [...pinned];
  while (out.length < max && [...buckets.values()].some((b) => b.length)) {
    for (const b of buckets.values()) {
      const next = b.shift();
      if (next && out.length < max) out.push(next);
    }
  }
  return out;
}
