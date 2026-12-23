/**
 * Search snippet (title/description) per model, reviewable in code; wins over the product's own SEO fields.
 * Tokens: {price} = current price, {stock} = "uit voorraad" / "op bestelling", {Stock} = the same with a capital.
 * `modified` is the date this page's written copy last changed (used as sitemap lastmod when newer than the row).
 */
export type ProductSeo = { title?: string; description?: string; modified?: string };

export const PRODUCT_SEO: Record<string, ProductSeo> = {
  "79bike-falcon-pro": {
    title: "79Bike Falcon Pro (L1e) | {price}, {stock} | EWaves",
    description: "79Bike Falcon Pro (L1e) kopen voor {price}: 10 kW, 72V 35Ah LG-accu en 59 kg, met kenteken voor de weg. {Stock} leverbaar bij EWaves in Heemstede.",
    modified: "2026-12-18",
  },
  "sur-ron-hyper-bee": {
    description: "Sur-Ron Hyper Bee kopen voor {price}: lichte offroad e-crosser van 39 kg met 5 kW en 50,4V 25Ah-accu. Bekijk specs, alternatieven en veelgestelde vragen.",
    modified: "2026-12-18",
  },
  "e-ride-pro-sr": {
    description: "E-Ride Pro SR kopen voor {price}: 25 kW piek, 72V 50Ah-accu (3.600 Wh) en 83 kg, leverbaar met kenteken. Proefrit op afspraak bij EWaves in Heemstede.",
    modified: "2026-12-18",
  },
  "talaria-komodo": {
    description: "Talaria Komodo kopen voor {price}: 32 kW piek, 97V 45Ah-accu en 98 kg, offroad of met L3e-kenteken. Bekijk specs, alternatieven en plan een proefrit.",
    modified: "2026-12-18",
  },
};

export function productSeo(slug: string, price: string, inStock: boolean): { title?: string; description?: string } {
  const seo = PRODUCT_SEO[slug];
  if (!seo) return {};
  const stock = inStock ? "uit voorraad" : "op bestelling";
  const fill = (t: string) => t.replace(/\{price\}/g, price).replace(/\{stock\}/g, stock).replace(/\{Stock\}/g, stock.charAt(0).toUpperCase() + stock.slice(1));
  return { ...(seo.title ? { title: fill(seo.title) } : {}), ...(seo.description ? { description: fill(seo.description) } : {}) };
}
