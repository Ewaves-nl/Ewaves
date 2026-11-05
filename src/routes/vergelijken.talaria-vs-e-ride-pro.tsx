import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat is krachtiger: Talaria of E-Ride Pro?", a: "In het high-end segment heeft de Talaria Komodo 32 kW en de E-Ride Pro SR 25 kW piekvermogen. De E-Ride Pro 3.0 heeft 15,8 kW piek." },
  { q: "Welke is geschikter voor beginners?", a: "Talaria Sting MX5 of E-Ride Pro 2.0 SE (10 kW piek). De SR (25 kW) en Komodo (32 kW) zijn uitdrukkelijk niet voor beginners." },
  { q: "Welke is lichter?", a: "Talaria Sting MX5: 76 kg, Talaria Komodo: 98 kg. E-Ride Pro 2.0 SE: 65 kg, 4.0: 73 kg, 3.0: 76 kg, SR: 83 kg (incl. accu)." },
  { q: "Welke accu is groter?", a: "Talaria Sting MX5: 72V 40Ah. Talaria Komodo: 97V 45Ah. E-Ride Pro 3.0, 4.0 en SR: 72V 50Ah; 2.0 SE: 72V 40Ah (2.880 Wh)." },
  { q: "Welke kan op kenteken?", a: "Beide. Talaria Sting MX5 is leverbaar met L1e-kenteken, de Komodo als L3e. E-Ride Pro 3.0, 4.0 en SR zijn leverbaar als L1e of L3e, de 2.0 SE als L1e." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-e-ride-pro")({
  head: () => compareHubHead({
    path: "/vergelijken/talaria-vs-e-ride-pro",
    title: "Talaria vs E-Ride Pro — Sting MX5 of 3.0? | EWaves",
    desc: "Talaria Sting MX5 vs E-Ride Pro 3.0 én Talaria Komodo vs E-Ride Pro SR. Vermogen, accu, gewicht en kenteken eerlijk vergeleken.",
    leftBrand: "Talaria",
    rightBrand: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Talaria vs E-Ride Pro — welke past bij jou?"
      intro="Talaria mikt op allround offroad-rijden; E-Ride Pro biedt modellen van 10 tot 25 kW piek. Hier de directe vergelijking."
      leftBrand="Talaria Sting MX5"
      rightBrand="E-Ride Pro 3.0"
      rows={[
        { label: "Piekvermogen", left: "—", right: "15,8 kW" },
        { label: "Accu", left: "72V 40Ah", right: "72V 50Ah (3.600 Wh)" },
        { label: "Gewicht incl. accu", left: "76 kg", right: "76 kg" },
        { label: "Kenteken", left: "L1e", right: "L1e of L3e" },
      ]}
      intro2={
        <p>
          <strong>Talaria Sting MX5</strong> heeft een 72V 40Ah accu, weegt 76 kg, haalt ca. 80 km (fabrieksopgave) en is leverbaar met L1e-kenteken. <strong>E-Ride Pro 3.0</strong> levert 15,8 kW piek / 6 kW nominaal, heeft een 72V 50Ah accu (3.600 Wh), weegt eveneens 76 kg en is leverbaar als L1e of L3e. In het high-end segment staan de Talaria Komodo (32 kW, 97V 45Ah, 98 kg, L3e) en de E-Ride Pro SR (25 kW, 72V 50Ah, 83 kg, L1e of L3e) tegenover elkaar.
        </p>
      }
      whoLeft={[
        "Je wilt allround comfort en recreatief rijden",
        "Je bent gemiddeld ervaren",
        "Je wilt direct L1e met kenteken",
        "Budget is doorslaggevend",
      ]}
      whoRight={[
        "Je komt uit benzine motorcross",
        "Je wilt een grotere accu (72V 50Ah)",
        "Je wilt kunnen kiezen tussen L1e en L3e",
        "Je wilt later kunnen doorgroeien naar 4.0 of SR",
      ]}
      verdict={
        <p>
          Voor <strong>recreatief gebruik en beginners</strong>: Talaria Sting MX5. Voor <strong>ervaren rijders die maximaal vermogen willen</strong>: Talaria Komodo of E-Ride Pro SR. De E-Ride Pro 3.0 is een prima middenweg.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Talaria", to: "/talaria" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
