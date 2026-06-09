import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat zijn de overeenkomsten tussen 79Bike en E-Ride Pro?", a: "Beide zijn jongere merken die zich positioneren tegenover Sur-Ron/Talaria. Beide bieden L1e-uitvoeringen voor de openbare weg en focussen op hogere specs voor de prijs." },
  { q: "Welke is sneller?", a: "E-Ride Pro SR is de snelste van beide (25 kW piek). 79Bike Falcon Pro is sneller dan een standaard Sur-Ron Light Bee, maar niet sneller dan E-Ride Pro SR." },
  { q: "Welke heeft betere bouwkwaliteit?", a: "Beide hebben hoge bouwkwaliteit. E-Ride Pro voelt iets premiumer door Europese afstelling en finish; 79Bike pakt het voor het geld erg goed aan." },
  { q: "Welke is voordeliger?", a: "79Bike Falcon Pro start lager dan E-Ride Pro 3.0 of SR. Voor pure prijs/kwaliteit wint 79Bike; voor pure prestaties wint E-Ride Pro SR." },
  { q: "Welke kan op kenteken?", a: "Beide leverbaar in L1e (45 km/u). EWaves regelt registratie." },
];

export const Route = createFileRoute("/vergelijken/79bike-vs-e-ride-pro")({
  head: () => compareHubHead({
    path: "/vergelijken/79bike-vs-e-ride-pro",
    title: "79Bike vs E-Ride Pro — value vs race | EWaves",
    desc: "79Bike Falcon Pro vs E-Ride Pro 3.0 en SR. Bouwkwaliteit, prestaties, prijs en geschiktheid eerlijk vergeleken door EWaves.",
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
      intro="Beide merken willen marktaandeel pakken van Sur-Ron en Talaria. 79Bike doet dat op prijs, E-Ride Pro op prestaties. Hier de directe vergelijking."
      leftBrand="79Bike Falcon Pro"
      rightBrand="E-Ride Pro 3.0"
      rows={[
        { label: "Vermogen (continu)", left: "10 kW", right: "10 kW" },
        { label: "Piekvermogen", left: "14 kW", right: "15 kW" },
        { label: "Accu", left: "72V 35Ah (LG)", right: "72V (config)" },
        { label: "Topsnelheid", left: "95 km/u", right: "95 km/u" },
        { label: "Actieradius", left: "70–120 km", right: "60–100 km" },
        { label: "Gewicht", left: "~59 kg", right: "~70 kg" },
        { label: "Vering karakter", left: "Comfortabel", right: "Sportief" },
        { label: "Kenteken (L1e)", left: "Ja", right: "Ja" },
        { label: "Aftermarket", left: "Beperkt", right: "Beperkt" },
        { label: "Prijsindicatie", left: "€4.490+", right: "€6.500+" },
      ]}
      intro2={
        <p>
          Op papier krijgt 79Bike Falcon Pro je vergelijkbaar vermogen voor circa €2.000 minder dan een E-Ride Pro 3.0. Het verschil zit in de afstelling: <strong>79Bike</strong> richt zich op recreatieve en commuter-rijders; <strong>E-Ride Pro</strong> mikt op sportieve offroad-rijders met race-DNA. Voor wie de SR overweegt is er geen vergelijk meer — daar pakt E-Ride Pro een ander prestatieniveau.
        </p>
      }
      whoLeft={[
        "Beste prijs/kwaliteit is doorslaggevend",
        "Comfortabel offroad / recreatief",
        "Lichter gewicht voor wendbaarheid",
        "Direct L1e met kenteken",
      ]}
      whoRight={[
        "Sportief / race-afstelling voor track-day",
        "Je overweegt later de SR",
        "Je waardeert Europees ontwikkeld merk",
        "Maximale prestaties zijn belangrijker dan prijs",
      ]}
      verdict={
        <p>
          Wie puur naar value kijkt: <strong>79Bike Falcon Pro</strong>. Wie sportief offroad rijdt of doorgroeit naar SR: <strong>E-Ride Pro 3.0</strong>. Beide modellen leveren we direct uit voorraad met garantie.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
