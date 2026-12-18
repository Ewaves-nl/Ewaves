import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement no longer holds, update the text.
const FALCON = "79bike-falcon-pro";
const SE = "e-ride-pro-2-0-se-road-legal";
const ERP3 = "e-ride-pro-3-0-road-legal";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Welke is krachtiger: 79Bike Falcon Pro of E-Ride Pro?", a: `De 79Bike Falcon Pro (${s.spec(FALCON, "power")}) en de E-Ride Pro 2.0 SE (${s.spec(SE, "power")}) zitten in dezelfde vermogensklasse. De E-Ride Pro 3.0 is krachtiger: ${s.spec(ERP3, "power")} (maximaal vermogen volgens fabrieksopgave).` },
  { q: "Welke is lichter?", a: `De 79Bike Falcon Pro: ${s.spec(FALCON, "weight")}. E-Ride Pro 2.0 SE: ${s.spec(SE, "weight")}, E-Ride Pro 3.0: ${s.spec(ERP3, "weight")}.` },
  { q: "Welke is voordeliger?", a: `De 79Bike Falcon Pro kost ${s.spec(FALCON, "price")}. De E-Ride Pro 2.0 SE kost ${s.spec(SE, "price")} en de 3.0 ${s.spec(ERP3, "price")}.` },
  { q: "Welke heeft de grootste accu?", a: `De E-Ride Pro 3.0: ${s.spec(ERP3, "battery")}. De E-Ride Pro 2.0 SE heeft ${s.spec(SE, "battery")}, de 79Bike Falcon Pro ${s.spec(FALCON, "battery")}.` },
  { q: "Welke kan op kenteken?", a: `Alle drie. 79Bike Falcon Pro: ${s.spec(FALCON, "plate")}. E-Ride Pro 2.0 SE: ${s.spec(SE, "plate")}. E-Ride Pro 3.0: ${s.spec(ERP3, "plate")}. EWaves regelt het kenteken.` },
];

export const Route = createFileRoute("/vergelijken/79bike-vs-e-ride-pro")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/79bike-vs-e-ride-pro",
    title: "79Bike Falcon Pro vs E-Ride Pro 2.0 SE en 3.0 | EWaves",
    desc: "79Bike Falcon Pro tegen E-Ride Pro 2.0 SE en 3.0: vermogen, accu, gewicht, kenteken en prijs uit ons aanbod. Advies en proefzitten op afspraak in Heemstede.",
    leftBrand: "79Bike",
    rightBrand: "E-Ride Pro",
    faqs,
    products: loaderData?.products,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="79Bike vs E-Ride Pro: Falcon Pro, 2.0 SE of 3.0?"
      intro="Drie e-crossers met kenteken. De 79Bike Falcon Pro is de lichtste en voordeligste; de E-Ride Pro 3.0 heeft het meeste vermogen en de grootste accu."
      leftBrand="79Bike"
      rightBrand="E-Ride Pro"
      pairs={[
        { left: FALCON, right: SE, title: "Zelfde vermogensklasse: 79Bike Falcon Pro vs E-Ride Pro 2.0 SE" },
        { left: FALCON, right: ERP3, title: "Een klasse hoger: 79Bike Falcon Pro vs E-Ride Pro 3.0" },
      ]}
      intro2={(s) => (
        <p>
          De 79Bike Falcon Pro en de E-Ride Pro 2.0 SE hebben allebei {s.spec(FALCON, "power")} maximaal vermogen. De Falcon Pro is lichter ({s.spec(FALCON, "weight")} tegen {s.spec(SE, "weight")}) en voordeliger ({s.spec(FALCON, "price")} tegen {s.spec(SE, "price")}); de 2.0 SE heeft een iets grotere accu ({s.spec(SE, "battery")}). Wie meer vermogen wil, kijkt naar de E-Ride Pro 3.0: {s.spec(ERP3, "power")} en {s.spec(ERP3, "battery")}, voor {s.spec(ERP3, "price")}.
        </p>
      )}
      whoLeft={[
        "Beste prijs-kwaliteitverhouding is doorslaggevend",
        "Je wilt een lichte, wendbare e-crosser",
        "Je wilt de weg op met L1e-kenteken",
        "LG-accucellen spreken je aan",
      ]}
      whoRight={[
        "Je wilt meer vermogen en een grotere accu (3.0)",
        "Je overweegt later de 4.0 of SR",
        "Je wilt kunnen kiezen in kentekenuitvoering",
        "Prestaties zijn belangrijker dan prijs",
      ]}
      verdict={(s) => (
        <p>
          Voor de beste prijs-kwaliteitverhouding: de 79Bike Falcon Pro ({s.spec(FALCON, "price")}). Zelfde vermogen, maar liever een iets grotere accu: de E-Ride Pro 2.0 SE. Meer vermogen en accu: de E-Ride Pro 3.0 ({s.spec(ERP3, "power")}). Vraag naar de actuele voorraad.
        </p>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
