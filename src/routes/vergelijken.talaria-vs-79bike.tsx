import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement ("meer vermogen", "lichter") no longer holds, update the text.
const MX5 = "talaria-sting-mx5";
const FALCON = "79bike-falcon-pro";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Welke is krachtiger: Talaria Sting MX5 of 79Bike Falcon Pro?", a: `De Talaria Sting MX5. Die levert ${s.spec(MX5, "power")} tegen ${s.spec(FALCON, "power")} voor de Falcon Pro (maximaal vermogen volgens fabrieksopgave). Ook de accu van de MX5 is groter: ${s.spec(MX5, "battery")} tegen ${s.spec(FALCON, "battery")}.` },
  { q: "Welke heeft de beste prijs-kwaliteitverhouding?", a: `De 79Bike Falcon Pro. Die kost ${s.spec(FALCON, "price")} tegen ${s.spec(MX5, "price")} voor de MX5, weegt ${s.spec(FALCON, "weight")} tegen ${s.spec(MX5, "weight")} en heeft LG-accucellen. Je krijgt minder vermogen, maar veel e-crosser voor je geld.` },
  { q: "Welke is lichter?", a: `De 79Bike Falcon Pro: ${s.spec(FALCON, "weight")}. De Talaria Sting MX5 weegt ${s.spec(MX5, "weight")}.` },
  { q: "Kunnen ze allebei op kenteken?", a: `Ja. De Talaria Sting MX5 is leverbaar met ${s.spec(MX5, "plate")}-kenteken en de 79Bike Falcon Pro met ${s.spec(FALCON, "plate")}-kenteken. Als L1e zijn beide begrensd op 45 km/u en rijd je met een AM-rijbewijs. EWaves regelt het kenteken.` },
  { q: "Welke heeft meer aftermarket en restwaarde?", a: "Talaria. Voor de Sting zijn meer upgrade-onderdelen te krijgen en de merknaam is bekender op de tweedehandsmarkt. Voor 79Bike levert EWaves de standaard onderdelen zelf." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-79bike")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/talaria-vs-79bike",
    title: "Talaria Sting MX5 vs 79Bike Falcon Pro: specs en prijs | EWaves",
    desc: "Talaria Sting MX5 tegen 79Bike Falcon Pro: vermogen, accu, gewicht, kenteken en prijs uit ons aanbod naast elkaar. Welke past bij jou?",
    leftBrand: "Talaria",
    rightBrand: "79Bike",
    faqs,
    products: loaderData?.products,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Talaria vs 79Bike: Sting MX5 of Falcon Pro?"
      intro="Twee L1e-e-crossers in dezelfde klasse. De Talaria Sting MX5 heeft meer vermogen en een grotere accu; de 79Bike Falcon Pro is lichter en voordeliger."
      leftBrand="Talaria"
      rightBrand="79Bike"
      pairs={[{ left: MX5, right: FALCON }]}
      extraRows={[
        { label: "Aftermarket", left: "Ruimer", right: "Beperkt, standaard onderdelen via EWaves" },
        { label: "Restwaarde", left: "Sterker", right: "Redelijk" },
      ]}
      intro2={(s) => (
        <p>
          Op vermogen en accu wint de Talaria Sting MX5: {s.spec(MX5, "power")} en een accu van {s.spec(MX5, "battery")}, tegen {s.spec(FALCON, "power")} en {s.spec(FALCON, "battery")} bij de 79Bike Falcon Pro. De Falcon Pro is wel {s.spec(FALCON, "weight")} tegen {s.spec(MX5, "weight")}, en kost {s.spec(FALCON, "price")} tegen {s.spec(MX5, "price")}. Daarmee is de Falcon Pro de keuze voor de beste prijs-kwaliteitverhouding, en de MX5 voor wie het meeste vermogen in deze klasse wil.
        </p>
      )}
      whoLeft={[
        "Je wilt het meeste vermogen en de grootste accu in deze klasse",
        "Je wilt later upgraden met aftermarket-onderdelen",
        "Restwaarde over een paar jaar is belangrijk",
        "Je waardeert een bekende merknaam",
      ]}
      whoRight={[
        "Je wilt de beste prijs-kwaliteitverhouding",
        "Je wilt een lichte, wendbare e-crosser",
        "LG-accucellen spreken je aan",
        "Je hebt geen uitgebreide upgrade-plannen",
      ]}
      verdict={(s) => (
        <p>
          Wil je het meeste vermogen: de Talaria Sting MX5 ({s.spec(MX5, "power")}). Wil je de meeste e-crosser voor je geld: de 79Bike Falcon Pro ({s.spec(FALCON, "price")}, {s.spec(FALCON, "weight")}). Beide zijn leverbaar met kenteken en krijgen bij EWaves dezelfde service en garantie. Twijfel je? Kom op afspraak proefzitten in Heemstede.
        </p>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk Talaria", to: "/talaria" }}
      rightLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
    />
  );
}
