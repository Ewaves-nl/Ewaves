import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Is 79Bike net zo betrouwbaar als Sur-Ron?", a: "De bouwkwaliteit van de Falcon-serie is hoog en LG-accucellen zijn bewezen. Sur-Ron heeft langere staat van dienst (sinds 2018) en grotere aftermarket. Bij EWaves krijgen beide dezelfde garantie." },
  { q: "Welke is sneller?", a: "Op papier 79Bike Falcon Pro (10 kW, 72V, 95 km/u) tegen Sur-Ron Light Bee X (6 kW, 60V, 75 km/u). 79Bike trekt sneller weg en haalt hogere topsnelheid. Sur-Ron Ultra Bee zit dichter bij 79Bike Falcon Pro qua prestaties." },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron, met grote afstand. Voor 79Bike vind je standaard onderdelen via EWaves, maar tuning-aftermarket is beperkt." },
  { q: "Wat is de wederverkoopwaarde?", a: "Sur-Ron Light Bee X houdt waarde uitstekend. 79Bike is jonger op de markt; de wederverkoopwaarde is redelijk maar lager dan Sur-Ron." },
  { q: "Welke past beter bij beginners?", a: "Sur-Ron Light Bee X, voorspelbaarder gedrag, lichter (~60 kg) en grote community om mee te leren." },
];

export const Route = createFileRoute("/vergelijken/sur-ron-vs-79bike")({
  loader: () => loadCompareData(),
  head: () => compareHubHead({
    path: "/vergelijken/sur-ron-vs-79bike",
    title: "Sur-Ron vs 79Bike: gevestigd merk tegen uitdager | EWaves",
    desc: "Sur-Ron Light Bee X vs 79Bike Falcon Pro: aftermarket, wederverkoopwaarde, specs en prijs naast elkaar. Eerlijke vergelijking van dealer EWaves in Heemstede.",
    leftBrand: "Sur-Ron",
    rightBrand: "79Bike",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Sur-Ron vs 79Bike: pionier tegen uitdager"
      intro="Sur-Ron heeft de markt gemaakt; 79Bike wil hem opnieuw definiëren. Wie wint per categorie?"
      leftBrand="Sur-Ron Light Bee X"
      rightBrand="79Bike Falcon Pro"
      rows={[
        { label: "Vermogen (continu)", left: "6 kW", right: "10 kW" },
        { label: "Accu", left: "60V 32Ah", right: "72V 35Ah (LG)" },
        { label: "Topsnelheid", left: "75 km/u", right: "95 km/u" },
        { label: "Actieradius", left: "40–80 km", right: "70–120 km" },
        { label: "Gewicht", left: "~60 kg", right: "~59 kg" },
        { label: "Kenteken (L1e)", left: "Ja (Z)", right: "Ja" },
        { label: "Aftermarket", left: "Zeer ruim", right: "Beperkt" },
        { label: "Wederverkoopwaarde", left: "Uitstekend", right: "Redelijk" },
        { label: "Prijsindicatie", left: "€4.700+", right: "€4.490+" },
      ]}
      intro2={
        <p>
          Op pure specs wint <strong>79Bike</strong>: meer vermogen, hogere accuspanning, langere actieradius, lager startbedrag. Op <strong>community, aftermarket en wederverkoopwaarde</strong> wint Sur-Ron met grote afstand. Welke beter is, hangt af van wat jij belangrijk vindt.
        </p>
      }
      whoLeft={[
        "Je bent beginner, voorspelbaar en lichter karakter",
        "Wederverkoopwaarde is je belangrijk",
        "Je wilt later tunen / uitbreiden",
        "Je waardeert een grote community",
      ]}
      whoRight={[
        "Je wilt maximale specs voor je geld",
        "Hogere topsnelheid en grotere actieradius",
        "Geen behoefte aan uitgebreide aftermarket",
        "L1e kenteken zonder gedoe",
      ]}
      verdict={
        <p>
          Voor <strong>beginners en lange-termijn-bezitters</strong>: Sur-Ron Light Bee X. Voor <strong>pure value-for-money en wie meer power wil</strong>: 79Bike Falcon Pro. In het hogere segment is Sur-Ron Ultra Bee een logischere vergelijking met 79Bike Falcon GT, beide krachtigere modellen.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Sur-Ron", to: "/sur-ron" }}
      rightLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
    />
  );
}
