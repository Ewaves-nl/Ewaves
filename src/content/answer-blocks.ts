/**
 * Answer-first intros (2–3 sentences) shown directly under the H1, for Google and AI answers.
 * Facts only from lib/business-facts.ts and the product rows; no experience claims.
 */
import { DEALER_BRANDS, MOTOR_DELIVERY_LINE } from "@/lib/business-facts";
import { formatPrice, type Product } from "@/lib/products";
import { getRegistration } from "@/lib/registration";
import { LICENCES } from "@/lib/licence-rules";

const BRANDS = `${DEALER_BRANDS.slice(0, -1).join(", ")} en ${DEALER_BRANDS[DEALER_BRANDS.length - 1]}`;
const DELIVERY = MOTOR_DELIVERY_LINE.charAt(0).toLowerCase() + MOTOR_DELIVERY_LINE.slice(1);

// TODO (eigenaar): vul hier eventueel één zin eigen ervaring aan (bijv. hoeveel motoren jullie per jaar afleveren); nu staan er alleen controleerbare feiten.
export const HOME_ANSWER =
  `Een elektrische crossmotor koop je bij EWaves in Heemstede: officieel dealer van ${BRANDS}, met modellen voor offroad en met L1e- of L3e-kenteken voor de openbare weg. ` +
  `Showroom en werkplaats zijn uitsluitend op afspraak geopend; ${DELIVERY}.`;

export const ECROSSERS_ANSWER =
  "Een e-crosser kopen doe je bij EWaves in Heemstede. Hieronder staan alle elektrische crossers uit ons aanbod, van instapmodel tot high-end, voor offroad of met L1e- of L3e-kenteken, met prijs en specificaties per model.";

/** Homepage section for "elektrische crossmotor volwassenen"; the model table next to it comes from the product rows. */
export const HOME_ADULT = {
  title: "Elektrische crossmotor voor volwassenen",
  paragraphs: [
    "Zoek je een elektrische crossmotor voor volwassenen? In de tabel staan de modellen uit onze categorieën gevorderd en high-end, met vermogen, gewicht, kentekenklasse en prijs.",
    `Wil je ermee de openbare weg op, kies dan een model met kenteken. Met L1e-kenteken (max. 45 km/u) rijd je met rijbewijs AM vanaf ${LICENCES.AM.minAge} jaar; met L3e-kenteken heb je een motorrijbewijs nodig (A1 vanaf ${LICENCES.A1.minAge} jaar, A2 vanaf ${LICENCES.A2.minAge} jaar, A vanaf ${LICENCES.A.minAge} jaar). Modellen zonder kenteken zijn alleen voor eigen terrein of circuit.`,
  ],
};

/** Extra homepage FAQs (visible and in FAQPage). */
export const HOME_EXTRA_FAQS = [
  { q: "Is een elektrische crossmotor geschikt voor volwassenen?", a: `Ja. Ons aanbod loopt van instapmodellen tot modellen voor gevorderde rijders en high-end modellen. Voor de openbare weg kies je een model met L1e-kenteken (rijbewijs AM, vanaf ${LICENCES.AM.minAge} jaar) of L3e-kenteken (motorrijbewijs); modellen zonder kenteken zijn voor eigen terrein of circuit.` },
  { q: "Waar koop ik een elektrische crossmotor met kenteken?", a: "Bij EWaves in Heemstede. Op de pagina Elektrische crossmotor met kenteken staan alle modellen die we met L1e- of L3e-kenteken leveren; wij regelen de registratie bij de RDW en leveren rijklaar af." },
];

/** Plate landing page: the "dirtbike" wording and the insurance duty (source: Rijksoverheid, Wam). */
export const WA_INSURANCE_URL = "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/auto/wa-verzekering-voertuig";
export const PLATE_DIRTBIKE =
  "Een elektrische dirtbike met kenteken is hetzelfde als een elektrische crossmotor met kenteken: dirtbike, crossmotor en e-crosser zijn verschillende namen voor hetzelfde type motor. Zoek je een dirtbike met kenteken, dan kies je dus uit de L1e- en L3e-modellen op deze pagina.";
export const PLATE_INSURANCE =
  "Staat er een kenteken op je naam, dan moet het voertuig volgens de Wet aansprakelijkheidsverzekering motorrijtuigen (Wam) WA-verzekerd zijn. Dat geldt voor een e-crosser met L1e-kenteken (bromfiets) en met L3e-kenteken (motorfiets). De verzekering sluit je zelf af bij een verzekeraar naar keuze.";
export const PLATE_INSURANCE_FAQ = {
  q: "Moet ik een elektrische crossmotor met kenteken verzekeren?",
  a: "Ja. Voor een voertuig met een kenteken op jouw naam is een WA-verzekering wettelijk verplicht (Wet aansprakelijkheidsverzekering motorrijtuigen). Dat geldt voor L1e en L3e. De verzekering sluit je zelf af bij een verzekeraar naar keuze.",
};

export const PLATE_ANSWER =
  `Een elektrische crossmotor met kenteken koop je bij EWaves in Heemstede, officieel dealer van ${BRANDS}. ` +
  "De modellen hieronder zijn leverbaar met L1e-kenteken (bromfiets, max. 45 km/u) of L3e-kenteken (motorfiets); wij regelen de registratie bij de RDW en leveren rijklaar af. " +
  `Bezoek uitsluitend op afspraak; ${DELIVERY}.`;

export const COMPARE_ANSWER =
  "Welke elektrische crossmotor het beste bij je past, hangt af van je niveau, of je met kenteken de weg op wilt en je budget. " +
  "Hieronder staat per situatie het voordeligste leverbare model uit ons aanbod, afgeleid uit categorie, kentekenklasse en prijs, gevolgd door directe merkvergelijkingen. " +
  `EWaves is officieel dealer van ${BRANDS}; advies en proefrit kunnen op afspraak in Heemstede.`;

// TODO (eigenaar): noem hier eventueel jullie eigen ervaring (aantal jaren, certificeringen, doorlooptijd van een beurt); dat staat nu nergens in de gegevens.
export const WORKSHOP_ANSWER =
  "De werkplaats van EWaves in Heemstede doet onderhoud, reparatie en tuning van elektrische crossmotoren, van klein onderhoud tot complete tuning. " +
  "Je komt uitsluitend op afspraak: plan via WhatsApp, telefoon of het contactformulier.";

type Lite = Pick<Product, "name" | "price" | "street" | "specs">;

function plateWord(p: Lite): string | null {
  const { classes, offroad } = getRegistration(p);
  if (classes.length === 2) return "L1e of L3e";
  if (classes[0]) return classes[0];
  return offroad ? "offroad" : null;
}

const join = (list: string[]) => (list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} en ${list[list.length - 1]}`);

/** "van € 3.299 tot € 7.499" / "voor € 2.999", from the prices of the given (new) models. */
export function priceRange(products: Pick<Product, "price">[]): string | null {
  const prices = products.map((p) => Number(p.price)).filter((n) => n > 0);
  if (!prices.length) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `voor ${formatPrice(min)}` : `van ${formatPrice(min)} tot ${formatPrice(max)}`;
}

/** Other spellings people search for; only used inside the brand answer. */
const BRAND_ALIAS: Record<string, string> = { "Sur-Ron": "ook geschreven als Surron" };

/** Brand page answer: who sells it, which models with plate class, price range, visit and delivery terms. */
export function brandAnswer(brand: string, models: Lite[]): string {
  const alias = BRAND_ALIAS[brand] ? ` (${BRAND_ALIAS[brand]})` : "";
  const names = models.map((p) => { const w = plateWord(p); return w ? `${p.name} (${w})` : p.name; });
  const range = priceRange(models);
  const offer = names.length ? ` In ons aanbod: ${join(names)}${range ? `, ${range}` : ""}.` : "";
  return `${brand}${alias} kopen in Nederland doe je bij EWaves in Heemstede, officieel ${brand}-dealer.${offer} Proefrit en advies uitsluitend op afspraak; ${DELIVERY}.`;
}

/** Price question for the brand FAQ (visible and in FAQPage), from the same prices as the model cards. */
export function brandPriceFaq(brand: string, models: Pick<Product, "name" | "price">[], plateFee: string): { q: string; a: string } | null {
  const priced = models.filter((p) => Number(p.price) > 0).sort((a, b) => Number(a.price) - Number(b.price));
  if (!priced.length) return null;
  const list = join(priced.map((p) => `${p.name} ${formatPrice(Number(p.price))}`));
  return {
    q: `Wat kost een ${brand} bij EWaves?`,
    a: `Actuele prijzen in ons aanbod (incl. BTW): ${list}. Bij modellen die met kenteken leverbaar zijn, kost het kenteken via EWaves ${plateFee} extra. ${MOTOR_DELIVERY_LINE}.`,
  };
}
