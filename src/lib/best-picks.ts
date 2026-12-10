import type { Product } from "./products";
import { getRegistration } from "./registration";

export type BestPick = {
  key: "instap" | "gevorderd" | "high-end" | "l1e" | "l3e" | "budget";
  /** Lowest-priced available new model in the group. */
  winner: Product;
  /** The other available models in the group, cheapest first. */
  others: Product[];
};

const isNew = (p: Product) => !p.isOccasion && p.productType !== "occasion";

/**
 * "Beste keuze per situatie" on /vergelijken: per situation the lowest-priced new model that is not sold out,
 * derived only from category, plate class (lib/registration) and price. No subjective ranking.
 */
export function bestPicks(products: Product[]): BestPick[] {
  const pool = products.filter((p) => isNew(p) && p.status !== "sold-out" && Number(p.price) > 0).sort((a, b) => a.price - b.price);
  const groups: [BestPick["key"], (p: Product) => boolean][] = [
    ["instap", (p) => p.category === "instap"],
    ["gevorderd", (p) => p.category === "gevorderd"],
    ["high-end", (p) => p.category === "high-end"],
    ["l1e", (p) => getRegistration(p).classes.includes("L1e")],
    ["l3e", (p) => getRegistration(p).classes.includes("L3e")],
    ["budget", () => true],
  ];
  const picks: BestPick[] = [];
  for (const [key, match] of groups) {
    const list = pool.filter(match);
    const winner = list[0];
    if (winner) picks.push({ key, winner, others: list.slice(1) });
  }
  return picks;
}
