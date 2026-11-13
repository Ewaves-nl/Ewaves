import type { Product } from "./products";
import { getRegistration } from "./registration";

const isNew = (p: Product) => !p.isOccasion && p.productType !== "occasion";

/**
 * New models for the plate landing page, grouped by the shared registration helper. Models with both
 * classes appear in both groups; offroad models and models without a plate class are left out.
 */
export function plateGroups(products: Product[]) {
  const news = products.filter(isNew);
  const reg = new Map(news.map((p) => [p.slug, getRegistration(p).classes]));
  const l1e = news.filter((p) => reg.get(p.slug)?.includes("L1e"));
  const l3e = news.filter((p) => reg.get(p.slug)?.includes("L3e"));
  const both = news.filter((p) => reg.get(p.slug)?.length === 2);
  return { l1e, l3e, both };
}
