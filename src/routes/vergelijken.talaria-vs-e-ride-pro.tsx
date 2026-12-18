import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement no longer holds, update the text.
const MX5 = "talaria-sting-mx5";
const ERP3 = "e-ride-pro-3-0-road-legal";
const KOMODO = "talaria-komodo";
const SR = "e-ride-pro-sr";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Wat is krachtiger: Talaria of E-Ride Pro?", a: `Het hangt af van de klasse. In het topsegment de Talaria Komodo: ${s.spec(KOMODO, "power")} tegen ${s.spec(SR, "power")} voor de E-Ride Pro SR. In de middenklasse de E-Ride Pro 3.0: ${s.spec(ERP3, "power")} tegen ${s.spec(MX5, "power")} voor de Talaria Sting MX5 (maximaal vermogen volgens fabrieksopgave).` },
  { q: "Welke heeft de grootste accu?", a: `In de middenklasse de E-Ride Pro 3.0 (${s.spec(ERP3, "battery")}) tegen de Talaria Sting MX5 (${s.spec(MX5, "battery")}). In het topsegment de Talaria Komodo (${s.spec(KOMODO, "battery")}) tegen de E-Ride Pro SR (${s.spec(SR, "battery")}).` },
  { q: "Welke is lichter?", a: `Talaria Sting MX5: ${s.spec(MX5, "weight")}, E-Ride Pro 3.0: ${s.spec(ERP3, "weight")}. Talaria Komodo: ${s.spec(KOMODO, "weight")}, E-Ride Pro SR: ${s.spec(SR, "weight")}.` },
  { q: "Welke kan op kenteken?", a: `Talaria Sting MX5: ${s.spec(MX5, "plate")}. E-Ride Pro 3.0: ${s.spec(ERP3, "plate")}. Talaria Komodo: ${s.spec(KOMODO, "plate")}. E-Ride Pro SR: ${s.spec(SR, "plate")}. EWaves regelt het kenteken.` },
  { q: "Welke is geschikter voor beginners?", a: "In deze vergelijking de middenklasse: Talaria Sting MX5 of E-Ride Pro 3.0. De Komodo en de SR zijn topmodellen met veel vermogen en uitdrukkelijk niet voor beginners." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-e-ride-pro")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/talaria-vs-e-ride-pro",
    title: "Talaria vs E-Ride Pro: Sting MX5 of 3.0? | EWaves",
    desc: "Talaria Sting MX5 tegen E-Ride Pro 3.0, en Talaria Komodo tegen E-Ride Pro SR. Vermogen, accu, gewicht, kenteken en prijs uit ons aanbod.",
    leftBrand: "Talaria",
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
      title="Talaria vs E-Ride Pro: welke past bij jou?"
      intro="Twee merken met modellen in de middenklasse en in het topsegment. We zetten ze per klasse naast elkaar, met de specificaties uit ons aanbod."
      leftBrand="Talaria"
      rightBrand="E-Ride Pro"
      pairs={[
        { left: MX5, right: ERP3, title: "Middenklasse: Talaria Sting MX5 vs E-Ride Pro 3.0" },
        { left: KOMODO, right: SR, title: "Topsegment: Talaria Komodo vs E-Ride Pro SR" },
      ]}
      intro2={(s) => (
        <p>
          In de middenklasse heeft de E-Ride Pro 3.0 meer vermogen ({s.spec(ERP3, "power")} tegen {s.spec(MX5, "power")}) en een grotere accu ({s.spec(ERP3, "battery")} tegen {s.spec(MX5, "battery")}); de Talaria Sting MX5 is voordeliger ({s.spec(MX5, "price")} tegen {s.spec(ERP3, "price")}). In het topsegment is de Talaria Komodo de krachtigste ({s.spec(KOMODO, "power")} tegen {s.spec(SR, "power")}) en de E-Ride Pro SR de lichtste ({s.spec(SR, "weight")} tegen {s.spec(KOMODO, "weight")}).
        </p>
      )}
      whoLeft={[
        "Je wilt een voordelige L1e-e-crosser met veel vermogen (Sting MX5)",
        "Je wilt het meeste vermogen in het topsegment (Komodo)",
        "Je rijdt vooral zwaar offroad terrein",
        "Je wilt een bekende merknaam",
      ]}
      whoRight={[
        "Je wilt een grotere accu in de middenklasse (3.0)",
        "Je wilt een lichter topmodel (SR)",
        "Je wilt later kunnen doorgroeien naar de 4.0 of SR",
        "Je komt uit benzine-motorcross",
      ]}
      verdict={(s) => (
        <p>
          Middenklasse: de E-Ride Pro 3.0 voor meer vermogen en accu, de Talaria Sting MX5 voor de lagere prijs ({s.spec(MX5, "price")}). Topsegment: de Talaria Komodo voor maximaal vermogen ({s.spec(KOMODO, "power")}), de E-Ride Pro SR voor minder gewicht. Twijfel? Vraag advies bij EWaves.
        </p>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk Talaria", to: "/talaria" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
