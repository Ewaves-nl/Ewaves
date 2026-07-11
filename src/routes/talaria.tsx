import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, type BrandFaq } from "@/components/site/BrandHub";

const FAQS: BrandFaq[] = [
  { q: "Wat maakt Talaria anders dan Sur-Ron?", a: "Talaria-modellen hebben doorgaans meer koppel, een grotere accu en een agressievere geometrie dan vergelijkbare Sur-Ron-modellen. Sur-Ron is iets lichter en speelser; Talaria voelt steviger en heeft meer trekkracht op losse ondergrond." },
  { q: "Welke Talaria modellen verkoopt EWaves?", a: "EWaves levert de volledige Talaria line-up zoals de Sting MX4 / MX5, XXX, X3 en het nieuwe high-end model Talaria Komodo. Alle modellen worden vóór levering door onze eigen werkplaats in Heemstede gecontroleerd en afgesteld." },
  { q: "Is een Talaria geschikt voor de openbare weg?", a: "Bepaalde Talaria-uitvoeringen zijn als L1e (45 km/u) gehomologeerd en mogen met kentekenplaat en bromfietsrijbewijs (AM) op de openbare weg. Vraag voor het bestellen altijd naar de actuele homologatiestatus per model." },
  { q: "Wat is de actieradius van een Talaria?", a: "Afhankelijk van model en rijstijl ligt het bereik tussen 50 en 110 km. De grotere accu's (40Ah+) en zuinige eco-stand verlengen de actieradius merkbaar. Voor lange tochten kun je een reserve-accu meenemen." },
  { q: "Hoeveel onderhoud heeft een Talaria?", a: "Veel minder dan een benzine-crossmotor. Geen olie verversen, geen versnellingsbak, geen luchtfilter. Wel periodiek controleren: ketting, remmen, banden, vering en accu. EWaves voert standaardonderhoud uit in eigen werkplaats." },
  { q: "Krijg ik garantie op een nieuwe Talaria?", a: "Ja. Elke nieuwe Talaria wordt geleverd met fabrieksgarantie, en EWaves verzorgt de garantieafhandeling rechtstreeks vanuit Heemstede — geen gedoe met buitenlandse importeurs." },
  { q: "Kan ik een Talaria proefrijden?", a: "Op afspraak in onze showroom in Heemstede. Bij serieuze interesse kun je verschillende Talaria modellen testen vóór aankoop." },
  { q: "Levert EWaves Talaria ook in België of Duitsland?", a: "Ja, EWaves bezorgt Talaria persoonlijk in heel Nederland, België en Duitsland. Levering wordt in overleg ingepland." },
];

export const Route = createFileRoute("/talaria")({
  head: () => brandHubHead({
    slug: "talaria",
    title: "Talaria kopen Nederland — alle modellen | EWaves",
    desc: "Talaria officiële dealer Nederland. Sting, XXX, X3 en Komodo direct uit voorraad. Eigen werkplaats, garantie en levering in NL, BE en DE.",
    breadcrumbName: "Talaria",
    faqs: FAQS,
  }),
  component: TalariaPage,
});

function TalariaPage() {
  return (
    <BrandHub
      brand="Talaria"
      eyebrow="Merk"
      title="Talaria — krachtig, lichtgewicht, no-nonsense."
      intro="Talaria is uitgegroeid tot de directe concurrent van Sur-Ron in het mid- tot high-end segment. Meer koppel, grotere accu en stevigere bouw — gericht op riders die meer willen dan een instapmodel."
      highlights={[
        { icon: "battery", label: "Accu", value: "60V — 72V (tot 45Ah)" },
        { icon: "gauge", label: "Vermogen", value: "8 — 14 kW" },
        { icon: "shield", label: "Homologatie", value: "L1e beschikbaar" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE" },
        { icon: "map", label: "Showroom", value: "Heemstede" },
      ]}
      bullets={[
        "Direct uit voorraad — geen wachtlijst van maanden",
        "Vooraf gecontroleerd en afgesteld in eigen werkplaats",
        "Fabrieksgarantie via EWaves, niet via een buitenlandse importeur",
        "Optioneel met kenteken — direct rijklaar gemaakt",
        "Reserveonderdelen op voorraad voor de meeste modellen",
        "Persoonlijke bezorging in heel NL, BE en DE",
      ]}
      about={
        <>
          <p>
            <strong>Talaria</strong> is het Chinese merk dat sinds 2020 razendsnel terrein wint in het Europese e-crosser-segment. Waar Sur-Ron pioneer was, heeft Talaria die formule verder doorontwikkeld: meer koppel, grotere accu en een stuggere geometrie die op losse ondergrond beter grip houdt. Het merk richt zich uitdrukkelijk op offroad-rijders die een serieuze opvolger zoeken van een benzine 125cc.
          </p>
          <p>
            De populairste modellen in onze showroom zijn de <strong>Talaria Sting MX5</strong> (instap-tot-gevorderd, met 40Ah accu en circa 8 kW vermogen), de <strong>Talaria XXX</strong> (sportief, hogere topsnelheid en doorgewerkte vering) en het nieuwste vlaggenschip, de <strong>Talaria Komodo</strong> — een high-end e-crosser met agressieve geometrie en een merkbaar hoger trekvermogen dan zijn voorgangers.
          </p>
          <p>
            <strong>Talaria in Nederland</strong> betekent voor veel kopers ook: importzekerheid. Door rechtstreeks via EWaves te kopen heb je geen risico op grijze import, weet je dat het serienummer schoon is en regelen wij garantie, onderdelen en eventueel kentekenregistratie volledig zelf. Onze werkplaats in Heemstede ziet inmiddels honderden Talaria's per jaar — die ervaring vertaalt zich naar betere setup-tips, betrouwbare reparaties en realistisch advies over welk model bij jouw rijstijl past.
          </p>
          <p>
            <strong>Geschikt voor de openbare weg?</strong> Bepaalde Talaria-uitvoeringen zijn als L1e (45 km/u) gehomologeerd en mogen met kenteken en AM-rijbewijs op de weg. Niet-gehomologeerde modellen rijd je op privéterrein of een crosscircuit. Wij adviseren je per model wat in jouw situatie kan.
          </p>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { label: "Talaria vs Sur-Ron — welke kies je?", to: "/vergelijken/talaria-vs-sur-ron" },
        { label: "Talaria vs 79Bike", to: "/vergelijken/talaria-vs-79bike" },
        { label: "Talaria vs E-Ride Pro", to: "/vergelijken/talaria-vs-e-ride-pro" },
        { label: "Beste e-crosser 2026", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Onze werkplaats", to: "/werkplaats" },
      ]}
    />
  );
}
