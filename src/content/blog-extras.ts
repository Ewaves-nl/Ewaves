/**
 * Reviewable additions to existing blog articles: search snippet, extra sections shown after the article text,
 * and a visible FAQ (also emitted as FAQPage). The article text itself stays in the database.
 * Facts only from the product rows, lib/licence-rules and what the article already states; prices are filled from
 * the product rows at render time. `modified` is the date these additions last changed (dateModified + sitemap lastmod).
 */
import { LICENCES, RDW_LICENCES_URL } from "@/lib/licence-rules";
import { PLATE_PAGE } from "@/lib/business-facts";

export type BlogModel = { slug: string; name: string };
export type BlogCtx = {
  /** Formatted current price of a visible model, or null when it is not in the webshop. */
  price: (slug: string) => string | null;
  l1e: BlogModel[];
  l3e: BlogModel[];
  plateFee: string;
};
export type BlogFaq = { q: string; a: string };
export type BlogExtra = {
  seoTitle?: string;
  seoDescription?: string;
  modified: string;
  html?: (c: BlogCtx) => string;
  faqs?: (c: BlogCtx) => BlogFaq[];
};

const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;
const model = (slug: string, name: string) => a(`/e-crossers/${slug}`, name);
const join = (list: string[]) => (list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} en ${list[list.length - 1]}`);
const priced = (c: BlogCtx, slug: string) => c.price(slug) ?? "prijs op aanvraag";
const PLATE_LINK = a(PLATE_PAGE, "elektrische crossmotor met kenteken");
const AM = LICENCES.AM.minAge;
const A1 = LICENCES.A1.minAge;
const A2 = LICENCES.A2.minAge;
const A = LICENCES.A.minAge;

export const BLOG_EXTRAS: Record<string, BlogExtra> = {
  "hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor": {
    seoTitle: "Elektrische crossmotor: hoe oud moet je zijn? 16 of 18 jaar",
    seoDescription: `Hoe oud moet je zijn voor een elektrische crossmotor? Op eigen terrein geldt geen leeftijdsgrens, met L1e-kenteken ${AM} jaar (AM) en met L3e ${A1} jaar (A1).`,
    modified: "2026-12-18",
    html: (c) => `
<h2>Kort antwoord: leeftijd per type e-crosser</h2>
<table><thead><tr><th>Type</th><th>Waar</th><th>Minimumleeftijd</th><th>Rijbewijs</th></tr></thead><tbody>
<tr><td>Offroad (zonder kenteken)</td><td>Eigen terrein of crossbaan</td><td>Geen wettelijke minimumleeftijd</td><td>Geen</td></tr>
<tr><td>L1e (bromfiets, max. 45 km/u)</td><td>Openbare weg</td><td>${AM} jaar</td><td>AM</td></tr>
<tr><td>L3e (motorfiets)</td><td>Openbare weg</td><td>${A1} jaar (A1), ${A2} jaar (A2), ${A} jaar (A)</td><td>A1, A2 of A</td></tr>
</tbody></table>
<p>Bron voor de rijbewijsleeftijden: ${`<a href="${RDW_LICENCES_URL}" target="_blank" rel="noopener">RDW – rijbewijscategorieën</a>`}.</p>
<h2>Hoe oud moet je zijn voor een Surron?</h2>
<p>Voor een Sur-Ron (ook geschreven als Surron) gelden dezelfde regels als voor elke andere elektrische crossmotor: het hangt af van de uitvoering. In ons aanbod is de ${model("sur-ron-hyper-bee", "Sur-Ron Hyper Bee")} een offroad-model zonder kenteken, dus alleen voor eigen terrein of een crossbaan; daar geldt geen wettelijke minimumleeftijd. De ${model("surron-ultra-bee-hp-2025", "Sur-Ron Ultra Bee HP 2025")} is leverbaar met L3e-kenteken; daarvoor heb je een motorrijbewijs nodig (A1 kan vanaf ${A1} jaar; welke categorie geldt, staat op het kentekenbewijs). Bekijk alle ${a("/sur-ron", "Sur-Ron-modellen")}.</p>
<h2>Elektrische crossmotor vanaf 16 jaar</h2>
<p>Vanaf ${AM} jaar mag je met een AM-rijbewijs de openbare weg op met een e-crosser met L1e-kenteken, begrensd op 45 km/u.${c.l1e.length ? ` In ons aanbod zijn dat: ${join(c.l1e.map((m) => model(m.slug, m.name)))}.` : ""} Bekijk elke ${PLATE_LINK} uit ons aanbod.</p>
<h2>Elektrische crossmotor voor kinderen van 12 jaar</h2>
<p>Onder de ${AM} jaar mag je niet met een e-crosser op de openbare weg: er is geen rijbewijs waarmee dat kan. Rijden kan alleen op eigen terrein of een crossbaan, met een offroad-model. Crossbanen en verenigingen kunnen eigen leeftijdsregels hanteren.</p>
<p>De lichtste offroad-modellen in ons aanbod zijn de ${model("sur-ron-hyper-bee", "Sur-Ron Hyper Bee")} (39 kg, 5.000 W) en de ${model("e-ride-pro-mini-r", "E-Ride Pro Mini R")} (53,5 kg, 8 kW piek). Of een model past bij een kind van 12, hangt af van lengte, gewicht en ervaring; laat je daarover adviseren in onze showroom in Heemstede, uitsluitend op afspraak.</p>`,
    faqs: (c) => [
      { q: "Hoe oud moet je zijn voor een elektrische crossmotor?", a: `Op eigen terrein of een crossbaan geldt geen wettelijke minimumleeftijd. Op de openbare weg heb je een model met kenteken en een rijbewijs nodig: met L1e-kenteken (max. 45 km/u) rijbewijs AM vanaf ${AM} jaar, met L3e-kenteken een motorrijbewijs: A1 vanaf ${A1} jaar, A2 vanaf ${A2} jaar en A vanaf ${A} jaar.` },
      { q: "Hoe oud moet je zijn voor een Surron?", a: `Dat hangt af van de uitvoering. Een Sur-Ron zonder kenteken, zoals de Sur-Ron Hyper Bee, mag alleen op eigen terrein of een crossbaan; daar geldt geen wettelijke minimumleeftijd. Voor een Sur-Ron met L3e-kenteken, zoals de Sur-Ron Ultra Bee HP 2025, heb je een motorrijbewijs nodig; A1 kan vanaf ${A1} jaar.` },
      { q: "Mag je met 16 jaar op een elektrische crossmotor rijden?", a: `Ja, op de openbare weg met een AM-rijbewijs en een e-crosser met L1e-kenteken, begrensd op 45 km/u.${c.l1e.length ? ` In ons aanbod: ${join(c.l1e.map((m) => m.name))}.` : ""}` },
      { q: "Mag een kind van 12 jaar op een elektrische crossmotor?", a: "Niet op de openbare weg. Op eigen terrein of een crossbaan geldt geen wettelijke minimumleeftijd; crossbanen en verenigingen kunnen wel eigen leeftijdsregels hanteren. Of een model past, hangt af van lengte, gewicht en ervaring." },
      { q: "Heb je een rijbewijs nodig voor een e-crosser zonder kenteken?", a: "Een e-crosser zonder kenteken mag niet op de openbare weg. Op eigen terrein of een crossbaan heb je geen rijbewijs nodig." },
    ],
  },

  // TODO (eigenaar): de MX4 staat niet in jullie gegevens. Lever de MX4-specificaties (vermogen, accu, gewicht) aan, dan komt er een echte vergelijkingstabel MX5 vs MX4.
  "talaria-sting-mx5-vs-mx4": {
    seoTitle: "Talaria Sting MX5: specs, prijs en verschil met MX4",
    seoDescription: "Talaria Sting MX5: 13,4 kW piek, 72V 40Ah-accu, 76 kg en leverbaar met L1e-kenteken. Bekijk de specificaties, de actuele prijs en het verschil met de MX4.",
    modified: "2026-12-18",
    html: (c) => `
<h2>Specificaties en prijs Talaria Sting MX5</h2>
<table><thead><tr><th>Specificatie</th><th>Talaria Sting MX5</th></tr></thead><tbody>
<tr><td>Piekvermogen</td><td>13,4 kW</td></tr>
<tr><td>Koppel</td><td>circa 500 Nm</td></tr>
<tr><td>Accu</td><td>72V 40Ah lithium-ion</td></tr>
<tr><td>Topsnelheid met L1e-kenteken</td><td>circa 45 km/u (begrensd)</td></tr>
<tr><td>Actieradius</td><td>circa 80 km</td></tr>
<tr><td>Gewicht</td><td>circa 76 kg</td></tr>
<tr><td>Laadtijd</td><td>circa 3 tot 4 uur</td></tr>
<tr><td>Wielen</td><td>19 inch voor en achter, offroad-banden</td></tr>
<tr><td>Display</td><td>TFT</td></tr>
<tr><td>Uitvoering</td><td>Offroad of met L1e-kenteken</td></tr>
<tr><td>Prijs bij EWaves</td><td>${priced(c, "talaria-sting-mx5")} incl. BTW (kenteken via EWaves: ${c.plateFee} extra)</td></tr>
</tbody></table>
<p>Dit zijn de specificaties van de ${model("talaria-sting-mx5", "Talaria Sting MX5")} zoals die in ons aanbod staat.</p>
<h2>En de Sting MX4?</h2>
<p>De Sting MX4 staat niet in ons aanbod; daarom noemen we hier geen prijs of specificaties van de MX4. Zoek je binnen Talaria juist meer vermogen dan de MX5, kijk dan naar de ${model("talaria-komodo", "Talaria Komodo")} (32 kW piek, 97V 45Ah-accu, leverbaar met L3e-kenteken). Alle modellen staan op de ${a("/talaria", "Talaria-pagina")}.</p>
<h2>Met de Sting MX5 de openbare weg op</h2>
<p>Met L1e-kenteken is de Sting MX5 een bromfiets: begrensd op circa 45 km/u en te rijden met rijbewijs AM vanaf ${AM} jaar. Bekijk elke ${PLATE_LINK} uit ons aanbod.</p>`,
    faqs: (c) => [
      { q: "Wat kost de Talaria Sting MX5?", a: `De Talaria Sting MX5 kost bij EWaves ${priced(c, "talaria-sting-mx5")} incl. BTW. Een kenteken via EWaves kost ${c.plateFee} extra.` },
      { q: "Mag de Talaria Sting MX5 op de openbare weg?", a: `Ja, in de uitvoering met L1e-kenteken: begrensd op circa 45 km/u en te rijden met rijbewijs AM vanaf ${AM} jaar. De offroad-uitvoering is alleen voor eigen terrein of circuit.` },
      { q: "Hoe zwaar is de Talaria Sting MX5 en welke accu heeft hij?", a: "De Sting MX5 weegt circa 76 kg en heeft een 72V 40Ah lithium-ion accu met een opgegeven actieradius van circa 80 km." },
      { q: "Verkoopt EWaves de Talaria Sting MX4 nog?", a: "Nee. Nieuw leveren wij alleen de Sting MX5." },
    ],
  },

  "sur-ron-light-bee-review-2026": {
    seoTitle: "Sur-Ron Light Bee X review 2026: specs, bereik, kenteken",
    seoDescription: "Sur-Ron (Surron) Light Bee en Light Bee X review: 6 kW piek, 60V 32Ah-accu, 50 kg en 60–100 km bereik. Lees de specs, plus- en minpunten en de L1e-optie.",
    modified: "2026-12-18",
    html: (c) => `
<h2>Prijs en leverbaarheid van de Surron Light Bee X</h2>
<p>De Sur-Ron Light Bee en Light Bee X (vaak geschreven als Surron Light Bee X) staan niet in onze webshop. Prijs en levertijd hoor je op aanvraag; ${a("/contact", "neem contact op")}.</p>
<p>Deze Sur-Ron-modellen staan wel in ons aanbod, met de actuele prijs:</p>
<table><thead><tr><th>Model</th><th>Uitvoering</th><th>Vermogen</th><th>Gewicht</th><th>Prijs</th></tr></thead><tbody>
<tr><td>${model("sur-ron-hyper-bee", "Sur-Ron Hyper Bee")}</td><td>Offroad</td><td>5.000 W</td><td>39 kg</td><td>${priced(c, "sur-ron-hyper-bee")}</td></tr>
<tr><td>${model("surron-ultra-bee-hp-2025", "Sur-Ron Ultra Bee HP 2025")}</td><td>Offroad of L3e-kenteken</td><td>18.000 W</td><td>85 kg</td><td>${priced(c, "surron-ultra-bee-hp-2025")}</td></tr>
</tbody></table>`,
    faqs: (c) => [
      { q: "Wat kost een Surron Light Bee X?", a: `De Light Bee X staat niet in onze webshop; de prijs hoor je op aanvraag. Wel in ons aanbod: de Sur-Ron Hyper Bee voor ${priced(c, "sur-ron-hyper-bee")} en de Sur-Ron Ultra Bee HP 2025 voor ${priced(c, "surron-ultra-bee-hp-2025")}.` },
      { q: "Mag de Sur-Ron Light Bee op de openbare weg?", a: `Alleen in de L1e-uitvoering met kenteken, begrensd op 45 km/u. Daarvoor heb je rijbewijs AM nodig, vanaf ${AM} jaar. De offroad-uitvoering is alleen voor eigen terrein of circuit.` },
      { q: "Verkoopt EWaves de Sur-Ron Light Bee X?", a: "De Light Bee X leveren we op aanvraag. De Sur-Ron Hyper Bee en de Sur-Ron Ultra Bee HP 2025 staan in onze webshop." },
    ],
  },

  "e-crosser-onderhoud-zelf": {
    seoTitle: "E-crosser onderhoud zelf doen: ketting, remmen en accu",
    seoDescription: "E-crosser onderhoud zelf doen? Zo onderhoud je ketting, remmen, banden, accu en bouten en maak je je elektrische crossmotor schoon. Met checklist per onderdeel.",
    modified: "2026-12-18",
    html: () => `
<h2>Onderhoud per onderdeel</h2>
<h3>Ketting</h3>
<p>Maak de ketting schoon, laat hem drogen en smeer hem met kettingspray: ongeveer elke 200 tot 300 km en na een natte of modderige rit. Controleer meteen de spanning. Een te losse ketting slijt sneller en kan van het tandwiel lopen; een te strakke ketting belast de lagers.</p>
<h3>Remmen</h3>
<p>Kijk elke maand naar de dikte van de remblokken en vervang ze ruim voordat het remmateriaal op is; houd minimaal 3 mm aan. Voelt de remhendel sponzig of moet je ver knijpen, laat dan de remvloeistof controleren. Remblokken en remschijven vind je bij ${a("/onderdelen/remmen", "remmen voor e-crossers")}.</p>
<h3>Banden</h3>
<p>Controleer wekelijks de bandenspanning (1,0 tot 1,6 bar, afhankelijk van het terrein) en kijk naar scheurtjes en afgesleten noppen. Nieuwe binnen- en buitenbanden staan bij ${a("/onderdelen/banden", "banden voor e-crossers")}.</p>
<h3>Accu</h3>
<p>Laad met de originele lader en bij kamertemperatuur, niet direct na een zware rit. Bewaar de accu bij langere stilstand op 40 tot 60%. Meer hierover lees je in ${a("/blog/e-crosser-laden-tips", "e-crosser accu laden")} en ${a("/blog/actieradius-e-crosser-verlengen", "actieradius verlengen")}.</p>
<h3>Bouten</h3>
<p>Loop na een zware rit en ongeveer elke 1.000 km de zichtbare bouten na, vooral bij stuurklemmen, voetsteunen, zwenkarm en motorophanging. Gebruik een momentsleutel en de aanhaalmomenten uit de handleiding van de fabrikant; die verschillen per merk en model.</p>
<h3>Schoonmaken</h3>
<p>Spoel de motor af met een tuinslang en gebruik geen hogedrukreiniger op accu, motor, lagers en stekkers. Droog de stekkers na een natte rit en smeer daarna de ketting opnieuw.</p>
<h2>Wanneer naar de werkplaats?</h2>
<p>Bij foutcodes, problemen met accu of controller, lekkende vering en alles wat onder garantie valt, kun je terecht in onze ${a("/werkplaats", "werkplaats in Heemstede")}, uitsluitend op afspraak. Onderdelen die je zelf wilt vervangen vind je bij de ${a("/onderdelen", "e-crosser onderdelen")}.</p>`,
    faqs: () => [
      { q: "Welk onderhoud kun je zelf doen aan een elektrische crossmotor?", a: "Bandenspanning controleren, ketting schoonmaken, smeren en spannen, remblokken controleren, bouten natrekken en de motor schoonmaken. Diagnose van motor, controller en accu en een revisie van de vering laat je in de werkplaats doen." },
      { q: "Hoe vaak moet je de ketting van een e-crosser smeren?", a: "Ongeveer elke 200 tot 300 km en na elke natte of modderige rit: schoonmaken, laten drogen en smeren met kettingspray." },
      { q: "Mag je een e-crosser met een hogedrukreiniger schoonmaken?", a: "Gebruik geen hogedrukreiniger op accu, motor, lagers en stekkers. Een tuinslang is voldoende." },
      { q: "Wanneer moet een e-crosser naar de werkplaats?", a: "Bij foutcodes, problemen met accu of controller, lekkende vering, een jaarlijkse controle en garantie. De werkplaats van EWaves in Heemstede werkt uitsluitend op afspraak." },
    ],
  },
};

/** Resolved additions for one article, as plain strings for the route loader. */
export function blogExtra(slug: string, ctx: BlogCtx) {
  const e = BLOG_EXTRAS[slug];
  if (!e) return null;
  return {
    seoTitle: e.seoTitle ?? null,
    seoDescription: e.seoDescription ?? null,
    modified: e.modified,
    html: e.html ? e.html(ctx).trim() : "",
    faqs: e.faqs ? e.faqs(ctx) : [],
  };
}
