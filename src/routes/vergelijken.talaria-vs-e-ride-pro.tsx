import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat is sneller: Talaria of E-Ride Pro?", a: "In het mid-segment trekken Talaria Sting en E-Ride Pro 3.0 vrijwel gelijk op. Maar E-Ride Pro SR (high-end) is significant sneller dan elke standaard Talaria — 25 kW piek op 70 kg is een ander verhaal." },
  { q: "Welke is geschikter voor beginners?", a: "Talaria Sting. E-Ride Pro 2.0 kan, maar de SR is uitdrukkelijk niet voor beginners — het vermogen overweldigt onervaren rijders snel." },
  { q: "Welke is lichter?", a: "E-Ride Pro modellen zijn doorgaans lichter (~70 kg vs Talaria ~75–80 kg). Dat scheelt merkbaar op single-track en in scherpe bochten." },
  { q: "Welke heeft betere vering?", a: "E-Ride Pro SR heeft een race-georiënteerde vering die op losse ondergrond beter werkt. Talaria's vering is comfortabeler voor recreatief rijden." },
  { q: "Welke kan op kenteken?", a: "Talaria Sting L1e — direct leverbaar. E-Ride Pro biedt L1e voor bepaalde modellen; SR is offroad-only zonder kenteken." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-e-ride-pro")({
  head: () => compareHubHead({
    path: "/vergelijken/talaria-vs-e-ride-pro",
    title: "Talaria vs E-Ride Pro — mid-range vs race-DNA | EWaves",
    desc: "Talaria Sting vs E-Ride Pro 3.0 én Talaria Komodo vs E-Ride Pro SR. Eerlijke vergelijking van Europees race-DNA tegenover Aziatisch mid-segment.",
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
      title="Talaria vs E-Ride Pro — recreatief of race?"
      intro="Talaria mikt op allround offroad-rijden; E-Ride Pro op maximale prestaties. Hier de directe vergelijking."
      leftBrand="Talaria Sting MX5"
      rightBrand="E-Ride Pro 3.0"
      rows={[
        { label: "Vermogen (continu)", left: "8 kW", right: "10 kW" },
        { label: "Piekvermogen", left: "11 kW", right: "15 kW" },
        { label: "Topsnelheid", left: "85 km/u", right: "95 km/u" },
        { label: "Actieradius", left: "60–110 km", right: "60–100 km" },
        { label: "Gewicht", left: "~75 kg", right: "~70 kg" },
        { label: "Vering karakter", left: "Comfortabel", right: "Sportief / strak" },
        { label: "Kenteken (L1e)", left: "Ja", right: "Ja" },
        { label: "Geschikt beginner", left: "Ja", right: "Ja (basis), Nee (SR)" },
        { label: "Prijsindicatie", left: "€5.400+", right: "€6.500+" },
      ]}
      intro2={
        <p>
          <strong>Talaria</strong> komt uit het Aziatische mass-market segment en is allround afgesteld. <strong>E-Ride Pro</strong> is Europees ontwikkeld met race-DNA: stuggere vering, directer gas en bij de SR een vermogen dat met benzine 250cc kan wedijveren. Voor recreatieve riders is Talaria comfortabeler; voor wie maximale prestaties zoekt is E-Ride Pro (en zeker de SR) de keuze.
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
        "Je wilt race-georiënteerde afstelling",
        "Je waardeert Europees ontwikkeld merk",
        "Maximum power-to-weight is je doel",
      ]}
      verdict={
        <p>
          Voor <strong>recreatief gebruik en beginners</strong>: Talaria Sting MX5. Voor <strong>ervaren rijders die maximaal vermogen willen</strong>: E-Ride Pro SR. De E-Ride Pro 3.0 is een prima middenweg. Bij EWaves hebben we beide platforms zelf duizenden kilometers gereden.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Talaria", to: "/talaria" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
