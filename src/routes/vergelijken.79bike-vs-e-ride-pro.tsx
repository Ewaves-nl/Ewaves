import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat zijn de overeenkomsten tussen 79Bike en E-Ride Pro?", a: "Beide zijn jongere merken naast Sur-Ron en Talaria. Beide bieden L1e-uitvoeringen voor de openbare weg." },
  { q: "Welke is krachtiger?", a: "79Bike Falcon Pro: 10 kW. E-Ride Pro 2.0 SE: 10 kW piek, 3.0: 15,8 kW piek, 4.0: 18 kW piek, SR: 25 kW piek." },
  { q: "Welke is lichter?", a: "79Bike Falcon Pro: 59 kg. E-Ride Pro 2.0 SE: 65 kg, 4.0: 73 kg, 3.0: 76 kg, SR: 83 kg (incl. accu)." },
  { q: "Welke is voordeliger?", a: "79Bike Falcon Pro start lager in prijs dan E-Ride Pro 3.0 of SR. Bekijk de actuele prijzen op de productpagina's." },
  { q: "Welke kan op kenteken?", a: "Beide. 79Bike Falcon Pro is leverbaar als L1e (45 km/u). E-Ride Pro 2.0 SE als L1e; 3.0, 4.0 en SR als L1e of L3e. EWaves regelt registratie." },
];

export const Route = createFileRoute("/vergelijken/79bike-vs-e-ride-pro")({
  loader: () => loadCompareData(),
  head: () => compareHubHead({
    path: "/vergelijken/79bike-vs-e-ride-pro",
    title: "79Bike vs E-Ride Pro — Falcon Pro of 3.0? | EWaves",
    desc: "79Bike Falcon Pro vs E-Ride Pro 3.0 en SR: vermogen, accu, gewicht, kenteken en prijs eerlijk vergeleken. Advies en proefrit op afspraak bij EWaves Heemstede.",
    leftBrand: "79Bike",
    rightBrand: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="79Bike vs E-Ride Pro — twee outsiders."
      intro="Beide merken willen marktaandeel pakken van Sur-Ron en Talaria. 79Bike doet dat op prijs, E-Ride Pro met modellen tot 25 kW piek. Hier de directe vergelijking."
      leftBrand="79Bike Falcon Pro"
      rightBrand="E-Ride Pro 3.0"
      rows={[
        { label: "Piekvermogen", left: "10 kW", right: "15,8 kW" },
        { label: "Accu", left: "72V 35Ah (LG)", right: "72V 50Ah (3.600 Wh)" },
        { label: "Gewicht incl. accu", left: "59 kg", right: "76 kg" },
        { label: "Kenteken", left: "L1e", right: "L1e of L3e" },
      ]}
      intro2={
        <p>
          <strong>79Bike Falcon Pro</strong> levert 10 kW met een 72V 35Ah LG-accu, weegt 59 kg en is leverbaar als L1e. <strong>E-Ride Pro 3.0</strong> levert 15,8 kW piek / 6 kW nominaal met een 72V 50Ah accu (3.600 Wh), weegt 76 kg en is leverbaar als L1e of L3e. Wie meer vermogen zoekt, kijkt bij E-Ride Pro naar de 4.0 (18 kW) of SR (25 kW).
        </p>
      }
      whoLeft={[
        "Beste prijs/kwaliteit is doorslaggevend",
        "Comfortabel offroad / recreatief",
        "Laag gewicht (59 kg)",
        "Direct L1e met kenteken",
      ]}
      whoRight={[
        "Meer vermogen en een grotere accu",
        "Je overweegt later de 4.0 of SR",
        "Je wilt kunnen kiezen tussen L1e en L3e",
        "Maximale prestaties zijn belangrijker dan prijs",
      ]}
      verdict={
        <p>
          Wie puur naar value kijkt: <strong>79Bike Falcon Pro</strong>. Wie meer vermogen en accucapaciteit wil: <strong>E-Ride Pro 3.0</strong>. Vraag naar de actuele voorraad.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
