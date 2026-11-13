import type { Product } from "./products";

/** Registration classes for an e-crosser. */
export type RegistrationClass = "L1e" | "L3e";
export type Registration = { classes: RegistrationClass[]; offroad: boolean };

/** Normalise the admin "street" value (e.g. "L1E", "l3e", "OFFROAD") to the display casing. */
export function normalizeStreet(street?: string | null): string | undefined {
  const v = (street ?? "").trim();
  if (!v) return undefined;
  return v.replace(/\bl([13])e\b/gi, "L$1e").replace(/^offroad$/i, "offroad");
}

/**
 * Single source for the plate badge, product FAQ and JSON-LD: the "street" field, widened by the
 * "Kenteken" spec row when that row lists more classes (e.g. "L1e … of L3e … — keuze bij bestelling").
 */
export function getRegistration(p: Pick<Product, "street" | "specs">): Registration {
  const street = (p.street ?? "").toUpperCase();
  const row = (p.specs ?? []).find((s) => s?.label?.trim().toLowerCase() === "kenteken")?.value ?? "";
  const src = `${street} ${row.toUpperCase()}`;
  const classes = (["L1e", "L3e"] as const).filter((c) => src.includes(c.toUpperCase()));
  return { classes: [...classes], offroad: classes.length === 0 && /OFFROAD/.test(street) };
}

/** "L1e", "L3e", "L1e/L3e" or null when the model has no plate option in the data. */
export function registrationLabel(p: Pick<Product, "street" | "specs">): string | null {
  const { classes } = getRegistration(p);
  return classes.length ? classes.join("/") : null;
}

/** Answer to "Mag de … op de openbare weg?", derived from the same data as the plate badge. */
export function roadLegalAnswer(p: Pick<Product, "street" | "specs">): string {
  const { classes, offroad } = getRegistration(p);
  if (classes.length === 2) {
    return "Ja — dit model is leverbaar als L1e (45 km/u, met AM-rijbewijs) of als L3e (met motorrijbewijs), met kenteken voor de openbare weg. Je kiest de uitvoering bij bestelling.";
  }
  if (classes[0] === "L1e") return "Ja — dit model is als L1e (45 km/u) gehomologeerd en mag met kentekenplaat en AM-rijbewijs op de openbare weg.";
  if (classes[0] === "L3e") return "Ja — dit model is in L3e uitvoering leverbaar voor de openbare weg, met motorrijbewijs en kenteken.";
  if (offroad) return "Nee — dit model is een offroad-uitvoering zonder kenteken en is bedoeld voor privéterrein of circuit.";
  return "Neem contact op met EWaves voor de kentekenmogelijkheden van dit model.";
}
