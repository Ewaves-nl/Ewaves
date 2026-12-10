/**
 * Single source for public product and blog URLs plus their permanent (301) redirects.
 * Only e-crossers and occasions live under /e-crossers/<slug>; every other product type
 * (onderdelen, accessoires) lives under /onderdeel/<slug>.
 */
export const BIKE_TYPES = ["e-crosser", "occasion"] as const;

export function isBikeType(productType: string | null | undefined): boolean {
  return productType === "e-crosser" || productType === "occasion";
}

export function productPath(slug: string, productType: string | null | undefined): string {
  return isBikeType(productType) ? `/e-crossers/${slug}` : `/onderdeel/${slug}`;
}

/** Old /e-crossers/<slug> slugs that moved to another bike slug. */
export const PRODUCT_SLUG_REDIRECTS: Record<string, string> = {
  "79bike-falcon-pro-l1e": "79bike-falcon-pro",
};

/** Blog articles that were merged into another article. */
export const BLOG_SLUG_REDIRECTS: Record<string, string> = {
  "sur-ron-light-bee-x-review": "sur-ron-light-bee-review-2026",
};

/**
 * Blog articles about a model EWaves sells, when the title uses shorthand
 * (e.g. "4.0 vs 3.0") or the article model itself is not in the webshop.
 */
export const BLOG_MODEL_OVERRIDES: Record<string, string[]> = {
  "e-ride-pro-4-0-vs-3-0": ["e-ride-pro-4-0-short-seat-road-legal", "e-ride-pro-3-0-road-legal"],
  "sur-ron-light-bee-review-2026": ["sur-ron-hyper-bee", "surron-ultra-bee-hp-2025"],
};

const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim()} `;

/** Webshop models an article is about: the override list, else every model whose full name is in the title. */
export function blogModels<T extends { slug: string; name: string }>(postSlug: string, title: string, models: T[]): T[] {
  const override = BLOG_MODEL_OVERRIDES[postSlug];
  if (override) return override.map((s) => models.find((m) => m.slug === s)).filter((m): m is T => !!m);
  const t = norm(title);
  const hits = models.filter((m) => t.includes(norm(m.name)));
  // "E-Ride Pro 3.0" must not also match a hypothetical "E-Ride Pro": keep only the longest names.
  return hits.filter((m) => !hits.some((o) => o !== m && norm(o.name).includes(norm(m.name).trim())));
}
