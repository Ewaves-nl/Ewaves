import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Is 79Bike een goed alternatief voor Talaria?", a: "Voor wie de specs van een Talaria Sting wil maar minder uit wil geven, is de 79Bike Falcon Pro een goed alternatief. Vergelijkbaar vermogen, LG-accucellen en hoge bouwkwaliteit voor minder geld." },
  { q: "Welke heeft betere aftermarket?", a: "Talaria heeft een grotere aftermarket, vooral voor vering en accu-upgrades. 79Bike groeit, maar voor specifieke tuning-onderdelen is Talaria nog leverbaarder." },
  { q: "Welke is sneller?", a: "Talaria Sting trekt in de praktijk iets sterker uit lage snelheden. Topsnelheid is vergelijkbaar (~85–95 km/u). Op rechte stukken voelen ze gelijkwaardig." },
  { q: "Welke krijgt makkelijker een kenteken?", a: "Beide leverbaar in L1e uitvoering. EWaves regelt registratie voor zowel Talaria Sting L1e als 79Bike Falcon Pro L1e." },
  { q: "Welke heeft hogere wederverkoopwaarde?", a: "Talaria, de naam staat steviger in de tweedehands markt. 79Bike houdt waarde redelijk, maar minder dan Talaria of Sur-Ron." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-79bike")({
  loader: () => loadCompareData(),
  head: () => compareHubHead({
    path: "/vergelijken/talaria-vs-79bike",
    title: "Talaria vs 79Bike: specs, prijs en conclusie | EWaves",
    desc: "Talaria Sting MX5 vs 79Bike Falcon Pro vergeleken. Vermogen, accu, prijs, kenteken en wederverkoopwaarde. Wie wint per categorie?",
    leftBrand: "Talaria",
    rightBrand: "79Bike",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Talaria vs 79Bike: premium of prijs/kwaliteit?"
      intro="Talaria heeft het premium-imago, 79Bike biedt vergelijkbare specs voor minder geld. Welke wint per categorie?"
      leftBrand="Talaria Sting MX5"
      rightBrand="79Bike Falcon Pro"
      rows={[
        { label: "Vermogen (continu)", left: "8 kW", right: "10 kW" },
        { label: "Accu", left: "60V 40Ah", right: "72V 35Ah (LG)" },
        { label: "Topsnelheid", left: "85 km/u", right: "95 km/u" },
        { label: "Actieradius (gem.)", left: "60–110 km", right: "70–120 km" },
        { label: "Gewicht", left: "~75 kg", right: "~59 kg" },
        { label: "Vering", left: "Verstelbaar USD", right: "USD verstelbaar" },
        { label: "Kenteken (L1e)", left: "Ja", right: "Ja" },
        { label: "Aftermarket", left: "Groeiend", right: "Klein, groeiend" },
        { label: "Wederverkoopwaarde", left: "Sterk", right: "Redelijk" },
        { label: "Prijsindicatie", left: "€5.400+", right: "€4.490+" },
      ]}
      intro2={
        <p>
          Op papier wint 79Bike: meer kW, hoger voltage, lichter gewicht en lagere prijs. Talaria wint op merkwaarde, aftermarket en wederverkoopwaarde. In de praktijk komt het neer op hoe lang je de bike wilt houden en hoe belangrijk je upgrade-pad is.
        </p>
      }
      whoLeft={[
        "Je wilt op termijn doortunen met aftermarket",
        "Wederverkoopwaarde over 2–3 jaar is belangrijk",
        "Je waardeert een gevestigde merknaam",
        "Je rijdt op losse ondergrond / zand",
      ]}
      whoRight={[
        "Je wilt de meeste specs voor je geld",
        "LG-accucellen en hoog voltage trekken je",
        "Lichtere bike voor wendbaarheid",
        "Geen merkfetisj, pure value-for-money",
      ]}
      verdict={
        <>
          <p>
            Pure rationele keuze: <strong>79Bike Falcon Pro</strong>. Meer kW, hogere accuspanning, lichter en goedkoper. Voor wie de bike binnen 2–3 jaar weer verkoopt of waarde hecht aan een groter merknetwerk: <strong>Talaria Sting MX5</strong>. Beide krijgen bij EWaves dezelfde service en garantie.
          </p>
        </>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Talaria", to: "/talaria" }}
      rightLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
    />
  );
}
