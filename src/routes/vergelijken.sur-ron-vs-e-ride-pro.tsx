import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat is krachtiger: Sur-Ron of E-Ride Pro?", a: "De E-Ride Pro SR heeft 25 kW piekvermogen. De Sur-Ron Ultra Bee HP 2025 levert 18 kW, met 21 kW in turbostand. De E-Ride Pro 4.0 heeft 18 kW piek en de 3.0 15,8 kW." },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron — geen discussie. De aftermarket voor E-Ride Pro is veel kleiner." },
  { q: "Welke is geschikter voor beginners?", a: "Sur-Ron Light Bee X of de E-Ride Pro 2.0 SE (10 kW piek). De SR met 25 kW piek is uitdrukkelijk niet voor beginners." },
  { q: "Welke is lichter?", a: "Sur-Ron Ultra Bee HP 2025: 85 kg. E-Ride Pro SR: 83 kg, 4.0: 73 kg, 3.0: 76 kg, 2.0 SE: 65 kg (alle gewichten incl. accu)." },
  { q: "Welke kan op kenteken?", a: "Beide. De Sur-Ron Ultra Bee HP 2025 is leverbaar met L3e-kenteken. De E-Ride Pro SR, 3.0 en 4.0 zijn leverbaar als L1e of L3e, de 2.0 SE als L1e (45 km/u). Alleen de Mini R is offroad." },
];

export const Route = createFileRoute("/vergelijken/sur-ron-vs-e-ride-pro")({
  loader: () => loadCompareData(),
  head: () => compareHubHead({
    path: "/vergelijken/sur-ron-vs-e-ride-pro",
    title: "Sur-Ron vs E-Ride Pro — Ultra Bee HP of SR? | EWaves",
    desc: "Sur-Ron vs E-Ride Pro: Hyper Bee en Ultra Bee HP 2025 naast de E-Ride Pro 2.0 SE, 3.0, 4.0 en SR. Vergelijk vermogen, accu, gewicht, kenteken en prijs.",
    leftBrand: "Sur-Ron",
    rightBrand: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Sur-Ron vs E-Ride Pro — community of vermogen?"
      intro="Sur-Ron is de bewezen klassieker met enorme aftermarket. E-Ride Pro biedt piekvermogen tot 25 kW bij de SR. Welke past bij jou?"
      leftBrand="Sur-Ron Ultra Bee HP 2025"
      rightBrand="E-Ride Pro SR"
      rows={[
        { label: "Piekvermogen", left: "18 kW (21 kW turbo)", right: "25 kW" },
        { label: "Accu", left: "74V 60Ah", right: "72V 50Ah (3.600 Wh)" },
        { label: "Gewicht incl. accu", left: "85 kg", right: "83 kg" },
        { label: "Kenteken", left: "L3e", right: "L1e of L3e" },
      ]}
      intro2={
        <p>
          Beide vlaggenschepen mikken op ervaren rijders. <strong>Sur-Ron Ultra Bee HP 2025</strong> levert 18 kW (21 kW turbo) met een 74V 60Ah accu, weegt 85 kg en is leverbaar met L3e-kenteken. <strong>E-Ride Pro SR</strong> heeft 25 kW piekvermogen, een 72V 50Ah accu (3.600 Wh), FASTACE-vering, weegt 83 kg en is leverbaar als L1e of L3e.
        </p>
      }
      whoLeft={[
        "Je wilt openbare weg gebruik (L3e)",
        "Allround karakter — recreatief én sportief",
        "Aftermarket en community zwaarwegend",
        "Accu 74V 60Ah",
      ]}
      whoRight={[
        "Maximaal piekvermogen (25 kW)",
        "Keuze tussen L1e en L3e",
        "FASTACE-vering",
        "Komt uit benzine motorcross",
      ]}
      verdict={
        <p>
          Voor <strong>community, aftermarket en een 74V 60Ah accu</strong>: Sur-Ron Ultra Bee HP 2025. Voor <strong>het hoogste piekvermogen</strong>: E-Ride Pro SR. Beide zijn leverbaar met kenteken. Twijfel? Vraag advies bij EWaves.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Sur-Ron", to: "/sur-ron" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
