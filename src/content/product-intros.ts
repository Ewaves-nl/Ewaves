/**
 * Intro per model on /e-crossers/<slug>, shown above the description/specs.
 * Facts only from the product rows (specs, plate class, category), lib/business-facts and lib/licence-rules.
 * Tokens: {price} = current price of the model, {plateFee} = plate price via EWaves.
 * No experience claims: where the owner's own experience would help, there is a TODO.
 */
import { LICENCES } from "@/lib/licence-rules";

const AM = `een AM-rijbewijs (vanaf ${LICENCES.AM.minAge} jaar)`;
const L3E = "een motorrijbewijs (A1, A2 of A, afhankelijk van het vermogen; de categorie staat op het kentekenbewijs)";
const VISIT = "Proefrit en advies kunnen in onze showroom in Heemstede, uitsluitend op afspraak.";

export const PRODUCT_INTROS: Record<string, string[]> = {
  // TODO (eigenaar): eigen rij-ervaring met de Falcon Pro (bijv. voor welke lengte/gewicht rijder hij prettig is) kan hier als extra zin.
  "79bike-falcon-pro": [
    `De 79Bike Falcon Pro is het instapmodel van 79Bike in ons aanbod en het 79Bike-model dat we met L1e-kenteken leveren. Met kenteken is hij begrensd op 45 km/u en rijd je hem met ${AM} op de openbare weg.`,
    "Hij heeft 10.000 W vermogen, een 72V 35Ah-accu met LG-cellen en weegt 59 kg. Daarmee is hij tien kilo lichter dan de Falcon GT (16.000 W, 72V 40Ah, 69 kg), die alleen als offroad-model leverbaar is.",
    `De Falcon Pro is er in drie kleuren (Kenshi Black met paars, rood of geel) en kost {price}; een kenteken via EWaves kost {plateFee} extra. Twijfel je tussen de modellen van 79Bike? ${VISIT}`,
  ],
  // TODO (eigenaar): in de database staat de Falcon GT in categorie "instap", terwijl de omschrijving hem "next-level" noemt — klopt de categorie?
  "79bike-falcon-gt": [
    "De 79Bike Falcon GT is de krachtigere uitvoering naast de Falcon Pro: 16.000 W vermogen in plaats van 10.000 W en een 72V 40Ah-accu met Samsung 50S-cellen in plaats van 72V 35Ah. Hij weegt 69 kg, tien kilo meer dan de Falcon Pro.",
    "De Falcon GT is een offroad-model zonder kenteken en dus bedoeld voor privéterrein of circuit. Wil je de openbare weg op, dan is de Falcon Pro met L1e-kenteken het 79Bike-model om naar te kijken.",
    `De Falcon GT is er in meerdere kleuren en kost {price}. Wil je weten welk 79Bike-model bij jouw gebruik past? ${VISIT}`,
  ],
  // TODO (eigenaar): bevestig of de Sigma ook als L1e leverbaar is (de oude omschrijving noemt L1e én L3e; de site toont L3e).
  "altis-sigma": [
    `De Altis Sigma staat in ons aanbod als model voor gevorderde rijders en is leverbaar met L3e-kenteken, het kenteken voor motorfietsen. Daarvoor heb je ${L3E} nodig.`,
    "De Sigma heeft circa 23.000 W vermogen, een 97,2V 35Ah-accu met Samsung 50S-cellen, een topsnelheid van circa 112 km/u en weegt 84 kg. Dat maakt hem het lichtere en voordeligere Altis-model naast de Omega, het topmodel met een 144V 35Ah-accu en een gewicht van 115 kg.",
    "Zoek je een Altis Sigma met L1e-kenteken (brommerkenteken)? Wij leveren de Sigma met L3e-kenteken; wil je met een brommerkenteken rijden, kijk dan naar onze L1e-modellen.",
    `De Altis Sigma kost {price}; een kenteken via EWaves kost {plateFee} extra. ${VISIT}`,
  ],
  // TODO (eigenaar): voor wie raden jullie de Omega in de praktijk aan (ervaring, circuitgebruik)? Nu staat er alleen wat uit de specificaties volgt.
  "altis-omega": [
    `De Altis Omega is het topmodel van Altis en staat in ons aanbod in de categorie high-end. Hij is leverbaar met L3e-kenteken; daarvoor heb je ${L3E} nodig.`,
    "De Omega heeft een 144V 35Ah-accu (circa 5.040 Wh), 51.000 tot 61.000 W piekvermogen, een topsnelheid van circa 128 km/u en weegt 115 kg. Ter vergelijking: de Altis Sigma heeft een 97,2V 35Ah-accu, circa 23.000 W en weegt 84 kg. De Omega is daarmee het zwaardere en krachtigere van de twee Altis-modellen, gericht op zwaar gebruik en hoge snelheden.",
    `De Altis Omega kost {price}; een kenteken via EWaves kost {plateFee} extra. ${VISIT}`,
  ],
  // TODO (eigenaar): vanaf welke leeftijd/lengte adviseren jullie de Hyper Bee? Dat staat niet in de productgegevens.
  "sur-ron-hyper-bee": [
    "De Sur-Ron Hyper Bee is het instapmodel van Sur-Ron in ons aanbod en met 39 kg het lichtste Sur-Ron-model dat we voeren. Hij is uitsluitend als offroad-uitvoering leverbaar, zonder kenteken, en dus bedoeld voor privéterrein of circuit.",
    "De Hyper Bee heeft 5.000 W vermogen, een 50,4V 25Ah-accu, een topsnelheid van circa 55 km/u en kleine wielen (14 inch voor, 12 inch achter). De Sur-Ron Ultra Bee HP 2025 is het grotere alternatief: 18.000 W, een 74V 60Ah-accu, 85 kg en leverbaar met L3e-kenteken.",
    `De Sur-Ron Hyper Bee kost {price}. Twijfel je of de Hyper Bee of een groter model beter past? ${VISIT}`,
  ],
  // TODO (eigenaar): eigen ervaring met de Ultra Bee HP op kenteken (bijv. welk rijbewijs klanten in de praktijk nodig hebben) kan hier worden aangevuld.
  "surron-ultra-bee-hp-2025": [
    `De Sur-Ron Ultra Bee HP 2025 staat in ons aanbod als model voor gevorderde rijders. Hij is leverbaar als offroad-uitvoering en met L3e-kenteken; voor de openbare weg heb je ${L3E} nodig.`,
    "De Ultra Bee HP levert 18.000 W in de sportstand (21.000 W in turbo), heeft een 74V 60Ah-accu, een topsnelheid van circa 95 km/u en weegt 85 kg. Naast de Sur-Ron Hyper Bee (5.000 W, 39 kg, alleen offroad) is dit het grote en krachtige Sur-Ron-model in ons aanbod.",
    `De Sur-Ron Ultra Bee HP 2025 kost {price}; een kenteken via EWaves kost {plateFee} extra. ${VISIT}`,
  ],
  // TODO (eigenaar): eigen rij-ervaring met de Sting MX5 (terrein, rijdersprofiel) kan hier als extra zin.
  "talaria-sting-mx5": [
    `De Talaria Sting MX5 staat in ons aanbod als model voor gevorderde rijders en is leverbaar als offroad-uitvoering en met L1e-kenteken. Met kenteken is hij begrensd op circa 45 km/u en rijd je hem met ${AM} op de openbare weg.`,
    "De Sting MX5 heeft 13,4 kW piekvermogen, een 72V 40Ah-accu, een actieradius van circa 80 km en weegt 76 kg. Hij is het lichtere en voordeligere Talaria-model naast de Komodo, die 32.000 W, een 97V 45Ah-accu en 98 kg heeft en met L3e-kenteken leverbaar is.",
    `De Talaria Sting MX5 kost {price}; een kenteken via EWaves kost {plateFee} extra. ${VISIT}`,
  ],
  // TODO (eigenaar): eigen ervaring met de Komodo (bijv. voor welke rijders jullie hem aanraden) kan hier worden aangevuld.
  "talaria-komodo": [
    `De Talaria Komodo staat in ons aanbod als model voor gevorderde rijders en is het krachtigste Talaria-model dat we voeren. Hij is leverbaar als offroad-uitvoering en met L3e-kenteken; voor de openbare weg heb je ${L3E} nodig.`,
    "De Komodo heeft 32.000 W piekvermogen, een 97V 45Ah-accu (circa 4.374 Wh), een topsnelheid van 105 tot 120 km/u, een actieradius van circa 115 km en weegt 98 kg. Ter vergelijking: de Talaria Sting MX5 heeft 13,4 kW, een 72V 40Ah-accu, weegt 76 kg en is leverbaar met L1e-kenteken.",
    `De Talaria Komodo is er in meerdere kleuren en kost {price}; een kenteken via EWaves kost {plateFee} extra. ${VISIT}`,
  ],
};

/** Occasion slug → slug of the same model new. */
export const OCCASION_NEW_MODEL: Record<string, string> = {
  "79bike-falcon-pro-occasion": "79bike-falcon-pro",
  "79bike-falcon-gt-occasion": "79bike-falcon-gt",
  "sur-ron-ultra-bee-hp-2025": "surron-ultra-bee-hp-2025",
  "talaria-komodo-occasion": "talaria-komodo",
};

// TODO (eigenaar): vul per occasion de staat en historie aan (bouwjaar, kilometerstand of draaiuren, onderhoud, eventuele schade)
// als specificatieregels "Bouwjaar" en "Kilometerstand" bij het product; die verschijnen dan vanzelf in deze intro.
/** Occasion intro: only what is in the occasion's own record (year/mileage rows when present, price). */
export function occasionIntro(name: string, facts: { label: string; value: string }[]): string[] {
  const known = facts.length ? ` ${facts.map((f) => `${f.label}: ${f.value}`).join(", ")}.` : "";
  return [
    `Deze ${name} is een occasion: een gebruikte e-crosser die in onze werkplaats in Heemstede is nagekeken.${known} De prijs van deze occasion is {price}.`,
    "De specificaties hieronder zijn die van het model. Bezichtigen kan in Heemstede, uitsluitend op afspraak.",
  ];
}

export function fillIntro(text: string, price: string, plateFee: string): string {
  return text.replace(/\{price\}/g, price).replace(/\{plateFee\}/g, plateFee);
}
