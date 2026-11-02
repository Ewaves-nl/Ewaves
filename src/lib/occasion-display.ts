import type { Product } from "./products";

export function sortOccasions(items: Product[]) {
  return [...items].sort((a, b) => Number(a.status === "sold-out") - Number(b.status === "sold-out"));
}

export function occasionSpecs(product: Product) {
  const find = (labels: string[]) => product.specs?.find((s) => labels.includes(s.label.trim().toLowerCase()))?.value;
  const mileage = find(["kilometerstand", "kilometers", "km-stand", "mileage"]);
  const hours = find(["gebruiksuren", "draaiuren", "uren", "hours"]);
  return [
    { label: "Bouwjaar", value: find(["bouwjaar", "modeljaar", "jaar", "year"]) },
    { label: mileage ? "Kilometerstand" : hours ? "Gebruiksuren" : "Kilometerstand", value: mileage || hours },
    { label: product.power ? "Vermogen" : "Accu", value: product.power || product.battery },
  ];
}