import type { Product } from "./products";
import { getRegistration } from "./registration";
import { popularProducts } from "./brand-media";

/**
 * Models to show under an article that names no brand or model of its own, so readers of
 * general articles (age, licence, plates) land on bikes that fit the question.
 */
export function blogPicks(slug: string, title: string, products: Product[], max = 3): { heading: string; picks: Product[] } {
  const text = `${slug} ${title}`.toLowerCase();
  const available = products.filter((p) => p.status !== "sold-out" && p.price > 0 && p.productType !== "occasion" && !p.isOccasion);
  const byPrice = (list: Product[]) => [...list].sort((a, b) => a.price - b.price).slice(0, max);
  if (/\b(oud|leeftijd|rijbewijs|am-rijbewijs|bromfiets|brommer|kenteken|l1e|16 jaar|weg op)\b/.test(text)) {
    const l1e = available.filter((p) => getRegistration(p).classes.includes("L1e"));
    if (l1e.length) return { heading: "Modellen met L1e-kenteken (vanaf 16 jaar, AM-rijbewijs)", picks: byPrice(l1e) };
  }
  if (/\b(kind|kinderen|jeugd|beginner|beginners|instap|eerste)\b/.test(text)) {
    const instap = available.filter((p) => p.category === "instap");
    if (instap.length) return { heading: "Instapmodellen uit ons aanbod", picks: byPrice(instap) };
  }
  return { heading: "Populair in onze showroom", picks: popularProducts(available, max) };
}
