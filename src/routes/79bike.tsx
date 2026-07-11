import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, type BrandFaq } from "@/components/site/BrandHub";

const FAQS: BrandFaq[] = [
  { q: "Wie zit er achter 79Bike?", a: "79Bike is een Chinees merk dat zich richt op het premium prijs/kwaliteit-segment. Sterke specs op papier, een uitstekend gefinishte frame en — bij de Falcon Pro — een 10 kW motor met 72V/35Ah LG-accu die je voor minder geld dan een vergelijkbare Sur-Ron of Talaria binnenhaalt." },
  { q: "Welke 79Bike modellen verkoopt EWaves?", a: "Wij voeren de 79Bike Falcon (instap), Falcon Pro (L1e met kenteken-optie) en de nieuwste Falcon GT. Alle modellen liggen direct in de showroom en worden door onze werkplaats afgesteld vóór levering." },
  { q: "Is 79Bike net zo betrouwbaar als Sur-Ron?", a: "Op specs is 79Bike opvallend concurrerend en de bouwkwaliteit van de Falcon-serie is hoog. Het merk is jonger dan Sur-Ron en de aftermarket is kleiner, maar onderdelen zijn via ons gewoon leverbaar." },
  { q: "Wat is de actieradius van een 79Bike Falcon?", a: "Met de 72V/35Ah LG-accu haalt de Falcon Pro circa 70–120 km, afhankelijk van rijmodus en terrein. In eco-stand op vlakke ondergrond zit je richting het maximum; offroad in sport-stand zakt het bereik richting 50–60 km." },
  { q: "Heeft 79Bike Falcon een kenteken?", a: "De Falcon Pro is leverbaar in een L1e uitvoering (45 km/u) die met kenteken en AM-rijbewijs de openbare weg op mag. EWaves regelt de kentekenregistratie indien gewenst." },
  { q: "Wat is de prijs van een 79Bike?", a: "De Falcon-serie zit afhankelijk van uitvoering tussen circa €4.500 en €6.000. Daarmee is 79Bike vaak honderden tot duizenden euro's voordeliger dan een vergelijkbaar uitgeruste Talaria of Sur-Ron Ultra Bee." },
  { q: "Krijg ik garantie op een 79Bike?", a: "Ja. EWaves levert fabrieksgarantie en verzorgt service en reparatie volledig in eigen huis." },
  { q: "Voor wie is 79Bike geschikt?", a: "Voor wie maximale specs voor zijn geld zoekt en geen merkfetisj heeft. Beginners en gevorderden die graag een complete machine willen zonder de premie van het Sur-Ron of Talaria label." },
];

export const Route = createFileRoute("/79bike")({
  head: () => brandHubHead({
    slug: "79bike",
    title: "79Bike Falcon kopen Nederland — Falcon Pro & GT | EWaves",
    desc: "79Bike officiële dealer Nederland. Falcon, Falcon Pro (L1e met kenteken) en Falcon GT uit voorraad. Premium prijs/kwaliteit, garantie, eigen werkplaats.",
    breadcrumbName: "79Bike",
    faqs: FAQS,
  }),
  component: BikePage79,
});

function BikePage79() {
  return (
    <BrandHub
      brand="79Bike"
      eyebrow="Merk"
      title="79Bike — meeste specs voor je geld."
      intro="79Bike is de challenger in het e-crosser segment. Hoge build-kwaliteit, sterke accu, krachtige motor — en een prijs die honderden tot duizenden euro's onder vergelijkbare Sur-Ron en Talaria modellen ligt."
      highlights={[
        { icon: "battery", label: "Accu", value: "72V 35Ah (LG)" },
        { icon: "gauge", label: "Vermogen", value: "tot 10 kW" },
        { icon: "shield", label: "Homologatie", value: "L1e (Falcon Pro)" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE" },
        { icon: "map", label: "Showroom", value: "Heemstede" },
      ]}
      bullets={[
        "Beste prijs/kwaliteit-verhouding in onze line-up",
        "LG-accucellen — bewezen kwaliteit",
        "Falcon Pro in L1e uitvoering — kenteken mogelijk",
        "Direct uit voorraad — geen wachttijd",
        "Service en onderdelen via onze eigen werkplaats",
        "Fabrieksgarantie afgehandeld door EWaves",
      ]}
      about={
        <>
          <p>
            <strong>79Bike</strong> is een Chinees merk dat zich bewust positioneert tegenover de gevestigde namen Sur-Ron en Talaria. De aanpak: dezelfde of betere componenten, een goed afgewerkt frame en een prijs die significant lager ligt. In de praktijk werkt die formule: de <strong>79Bike Falcon Pro</strong> levert 10 kW vermogen, een 72V/35Ah LG-accu en topsnelheden tot 95 km/u — voor het geld van een instap-Talaria.
          </p>
          <p>
            De nieuwste <strong>79Bike Falcon GT</strong> is sportiever afgesteld, met een agressievere geometrie en upgrade-bare vering. Voor wie minder budget heeft is er de standaard <strong>79Bike Falcon</strong> als instap. Alle Falcon-modellen delen dezelfde basis en zijn dus eenvoudig door te ontwikkelen met aftermarket-onderdelen.
          </p>
          <p>
            <strong>79Bike in Nederland</strong> is nog een nichemerk, maar groeit hard. Onze ervaring na honderden ritten met diverse Falcon-uitvoeringen: deze bikes verdienen meer aandacht dan ze nu krijgen. Vooral kopers die geen badge-snobisme hebben en gewoon de meeste e-crosser voor hun geld willen, komen na een testrit met een glimlach naar buiten.
          </p>
          <p>
            <strong>Kenteken?</strong> Ja — de Falcon Pro is leverbaar in L1e uitvoering, met geldige typegoedkeuring voor de openbare weg. Wij regelen de kentekenregistratie en leveren rijklaar inclusief verzekeringsadvies.
          </p>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { label: "79Bike vs Talaria", to: "/vergelijken/talaria-vs-79bike" },
        { label: "79Bike vs Sur-Ron", to: "/vergelijken/sur-ron-vs-79bike" },
        { label: "Beste e-crosser 2026", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats", to: "/werkplaats" },
        { label: "Service & garantie", to: "/service" },
      ]}
    />
  );
}
