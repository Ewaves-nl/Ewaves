import { createFileRoute } from "@tanstack/react-router";
import { BrandHub, brandHubHead, type BrandFaq } from "@/components/site/BrandHub";

const FAQS: BrandFaq[] = [
  { q: "Is een Sur-Ron echt zo betrouwbaar als iedereen zegt?", a: "Ja. Sur-Ron is sinds 2018 in Europa actief en heeft inmiddels een uitgebreid netwerk van onderdelen en aftermarket-support. De Light Bee X is een van de meest geteste e-crossers ter wereld, met een bewezen track record." },
  { q: "Welke Sur-Ron modellen verkoopt EWaves?", a: "EWaves levert de Sur-Ron Light Bee X, Storm Bee, Ultra Bee en Ultra Bee HP 2025. Alle modellen worden vóór levering volledig gecontroleerd in onze eigen werkplaats in Heemstede." },
  { q: "Wat is het verschil tussen Sur-Ron Light Bee en Ultra Bee?", a: "De Light Bee X is het lichte instapmodel (circa 60 kg, 6 kW). De Ultra Bee is fors zwaarder (~95 kg), heeft 12-13 kW vermogen, een grotere 74V/55Ah accu en bredere offroad-banden. De Ultra Bee voelt meer als een echte motorcross." },
  { q: "Mag een Sur-Ron op de openbare weg?", a: "Alleen met geldige typegoedkeuring (L1e of L3e), kenteken en bijpassend rijbewijs. De Ultra Bee HP is in bepaalde uitvoeringen als L3e te leveren. Vraag ons naar de actuele status per model." },
  { q: "Wat is de actieradius van een Sur-Ron?", a: "De Light Bee X rijdt 40–80 km per lading. De Ultra Bee haalt 80–120 km afhankelijk van rijstijl. Met sport-stand en zwaar offroad-gebruik daalt het bereik aanzienlijk; in eco-stand op vlakke ondergrond haal je het maximum." },
  { q: "Wat kost het onderhoud van een Sur-Ron?", a: "Beduidend lager dan een benzinecrosser. Geen olie, geen versnellingsbak, geen luchtfilter. Standaard service in onze werkplaats kost vanaf circa €99,- voor een check-up; remmen, banden en ketting zijn de grootste slijtdelen." },
  { q: "Krijg ik garantie op een Sur-Ron via EWaves?", a: "Ja. Officiële fabrieksgarantie, afgehandeld door ons — niet door een buitenlandse partij. Daardoor heb je geen verzendgedoe en zijn reparaties snel geregeld." },
  { q: "Kan ik mijn oude motor inruilen voor een Sur-Ron?", a: "Inruil is bespreekbaar. Stuur foto's, kilometerstand en uitvoering via WhatsApp of het contactformulier en wij doen een vrijblijvende taxatie." },
];

export const Route = createFileRoute("/sur-ron")({
  head: () => brandHubHead({
    slug: "sur-ron",
    title: "Sur-Ron kopen Nederland — Light Bee, Ultra Bee | EWaves",
    desc: "Sur-Ron dealer Nederland. Light Bee X, Storm Bee, Ultra Bee en Ultra Bee HP 2025 direct uit voorraad. Eigen werkplaats, garantie, levering NL/BE/DE.",
    breadcrumbName: "Sur-Ron",
    faqs: FAQS,
  }),
  component: SurRonPage,
});

function SurRonPage() {
  return (
    <BrandHub
      brand="Sur-Ron"
      eyebrow="Merk"
      title="Sur-Ron — de pionier van de elektrische crosser."
      intro="Sur-Ron is sinds 2018 dé naam binnen de e-crosser scene. Bewezen techniek, breed onderdelennetwerk en een aftermarket waar je vrijwel alles voor kunt vinden. Van compacte Light Bee tot zware Ultra Bee."
      highlights={[
        { icon: "battery", label: "Accu", value: "60V — 74V (tot 55Ah)" },
        { icon: "gauge", label: "Vermogen", value: "6 — 13 kW" },
        { icon: "shield", label: "Homologatie", value: "L1e / L3e (per model)" },
        { icon: "wrench", label: "Onderdelen", value: "Ruim op voorraad" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE" },
        { icon: "map", label: "Showroom", value: "Heemstede" },
      ]}
      bullets={[
        "Pionier van de e-crosser markt — bewezen techniek",
        "Grootste aftermarket: upgrades, tuning, beschermers, accu's",
        "Light Bee X als perfecte instapper, Ultra Bee voor serieuze riders",
        "L3e-uitvoeringen mogelijk voor de openbare weg",
        "Garantie + service via onze eigen werkplaats",
        "Inruil van oude motoren is bespreekbaar",
      ]}
      about={
        <>
          <p>
            <strong>Sur-Ron</strong> is de naam die de elektrische crossmotor op de kaart heeft gezet. Wat begon als een lichtgewicht offroad-bike voor de Aziatische markt, groeide uit tot een wereldwijd fenomeen waar nu vrijwel elke andere fabrikant zich aan probeert te meten. De Sur-Ron <strong>Light Bee X</strong> blijft het meest verkochte model: licht (rond de 60 kg), wendbaar en met genoeg vermogen om serieuze offroad ritten te maken — ideaal voor wie net begint of een speelse trail-bike zoekt.
          </p>
          <p>
            Voor wie meer wil, zijn er de zwaardere modellen. De <strong>Sur-Ron Storm Bee</strong> en met name de <strong>Ultra Bee</strong> en <strong>Ultra Bee HP 2025</strong> zijn volwaardige offroad-motoren met 12–13 kW vermogen, USD-vering, grote 19/21" wielen en accu's tot 55Ah bij 74V. Onze werkplaats heeft de Ultra Bee HP uitgebreid getest en concludeert: dit is de meest complete Sur-Ron tot nu toe.
          </p>
          <p>
            <strong>Sur-Ron in Nederland</strong> wordt vaak gekocht door rijders die zekerheid willen. Het merk bestaat lang, parts zijn overal te krijgen, en de community deelt actief kennis. Bij EWaves regelen we kenteken, garantie, ombouw en service onder één dak. Of je nu een Light Bee als trail-speeltje wilt of een Ultra Bee HP met L3e-kenteken — we leveren rijklaar.
          </p>
          <p>
            <strong>Vergelijking met andere merken:</strong> Sur-Ron is conservatiever afgesteld dan een Talaria of E-Ride Pro, maar daardoor ook voorspelbaarder en betrouwbaarder. Voor wie minder ervaring heeft of een trouwe daily wil, is Sur-Ron vaak de veiligste keuze. Wie maximaal koppel zoekt, kijkt eerder naar Talaria of E-Ride Pro SR.
          </p>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { label: "Sur-Ron vs Talaria — vergelijking", to: "/vergelijken/talaria-vs-sur-ron" },
        { label: "Sur-Ron vs 79Bike", to: "/vergelijken/sur-ron-vs-79bike" },
        { label: "Sur-Ron vs E-Ride Pro", to: "/vergelijken/sur-ron-vs-e-ride-pro" },
        { label: "Beste e-crosser 2026", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats & service", to: "/werkplaats" },
      ]}
    />
  );
}
