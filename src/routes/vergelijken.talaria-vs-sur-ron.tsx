import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat is sneller: Talaria of Sur-Ron?", a: "In het instapsegment is Talaria Sting MX5 iets sterker uit lage snelheden dan Sur-Ron Light Bee. In het high-end segment trekken Sur-Ron Ultra Bee HP en Talaria XXX vrijwel gelijk op. Topsnelheid is grotendeels gelijk (95–110 km/u afhankelijk van afstelling)." },
  { q: "Welke is betrouwbaarder: Talaria of Sur-Ron?", a: "Sur-Ron heeft langere staat van dienst (vanaf 2018) en een grote aftermarket. Talaria is sinds 2020 in Europa actief en de bouwkwaliteit is hoog. Beide krijgen bij EWaves fabrieksgarantie." },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron, ruimschoots. Voor Sur-Ron Light Bee vind je veel upgrades; voor Talaria groeit de aftermarket, maar is kleiner." },
  { q: "Welke is goedkoper?", a: "Per prijsklasse zijn ze vergelijkbaar. Talaria Sting is iets goedkoper dan Sur-Ron Ultra Bee bij vergelijkbare accu. Light Bee X blijft de voordeligste volwaardige e-crosser." },
  { q: "Welke kan op kenteken?", a: "Beide. Talaria Sting L1e en Sur-Ron Light Bee Z zijn allebei L1e-gehomologeerd (45 km/u). Sur-Ron Ultra Bee HP is in bepaalde uitvoeringen L3e leverbaar." },
  { q: "Welke kies ik als beginner?", a: "Sur-Ron Light Bee X, voorspelbaarder, lichter (~60 kg) en met de grote community om mee te sparren. Talaria Sting is een prima alternatief voor wie meer koppel wil." },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-sur-ron")({
  loader: () => loadCompareData(),
  head: () => compareHubHead({
    path: "/vergelijken/talaria-vs-sur-ron",
    title: "Talaria vs Sur-Ron: welke e-crosser kies je? | EWaves",
    desc: "Eerlijke vergelijking Talaria vs Sur-Ron op vermogen, accu, gewicht, kenteken en prijs. Voor wie welke kiest, getest in onze werkplaats.",
    leftBrand: "Talaria",
    rightBrand: "Sur-Ron",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Talaria vs Sur-Ron: eerlijke vergelijking"
      intro="Twee van de bekendste e-crosser merken. Beide goed, beide anders. Wij verkopen ze allebei en kennen de verschillen uit dagelijkse praktijk."
      leftBrand="Talaria Sting MX5"
      rightBrand="Sur-Ron Light Bee X"
      rows={[
        { label: "Vermogen (continu)", left: "8 kW", right: "6 kW" },
        { label: "Piekvermogen", left: "11 kW", right: "8 kW" },
        { label: "Accu", left: "60V 40Ah", right: "60V 32Ah" },
        { label: "Topsnelheid", left: "85 km/u", right: "75 km/u" },
        { label: "Actieradius (gem.)", left: "60–110 km", right: "40–80 km" },
        { label: "Gewicht", left: "~75 kg", right: "~60 kg" },
        { label: "Vering", left: "Verstelbaar USD", right: "Standaard USD" },
        { label: "Kenteken (L1e)", left: "Ja", right: "Ja (Z-variant)" },
        { label: "Aftermarket", left: "Groeiend", right: "Zeer ruim" },
        { label: "Prijsindicatie", left: "€5.400+", right: "€4.700+" },
      ]}
      intro2={
        <>
          <p>
            <strong>Talaria</strong> is sinds 2020 in Europa de directe concurrent van Sur-Ron geworden. Het merk pakt elke iteratie iets meer marktaandeel door op de zwakke punten van Sur-Ron te springen: meer koppel uit lage snelheden, grotere accu en stuggere geometrie. <strong>Sur-Ron</strong> blijft pionier en heeft als groot voordeel een gigantische aftermarket waar je vrijwel alles voor kunt vinden, van bredere zwenkarmen tot complete vermogen-upgrades.
          </p>
          <p>
            In de praktijk merk je het verschil vooral op losse ondergrond: een Talaria voelt steviger en trekt eerder weg, een Sur-Ron is speelser en wendbaarder. Voor wie veel single-track rijdt is Sur-Ron vaak prettiger; voor wie zandvlaktes of zware offroad doet, is Talaria de logischere keuze.
          </p>
        </>
      }
      whoLeft={[
        "Je wilt meer koppel uit lage snelheden",
        "Je rijdt op losse ondergrond / zand",
        "Je wilt een grotere accu (40Ah+) standaard",
        "Je hebt geen voorkeur voor uitgebreide aftermarket",
      ]}
      whoRight={[
        "Je bent beginner, voorspelbaar gedrag",
        "Je wilt het lichtste model voor single-track",
        "Je wilt veel keuze in upgrades en parts",
        "Je gaat op termijn tunen, community-support",
      ]}
      verdict={
        <>
          <p>
            Wij verkopen beide merken, en meestal is de keuze snel gemaakt. Ben je beginner of zoek je vooral wendbaarheid, dan past de <strong>Sur-Ron Light Bee X</strong> het best. Wil je meer koppel en een grotere accu, kies dan de <strong>Talaria Sting MX5</strong>. In het high-end segment is de Sur-Ron Ultra Bee HP 2025 het meest compleet; de Talaria Komodo past beter bij wie een agressievere geometrie zoekt.
          </p>
          <p>
            Twijfel je? Plan een testrit in onze showroom, vijf minuten op beide en je weet welke bij je past.
          </p>
        </>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk alle Talaria modellen", to: "/talaria" }}
      rightLink={{ label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron" }}
    />
  );
}
