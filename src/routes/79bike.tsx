import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";

const EYEBROW = "Officieel 79Bike-dealer in Nederland";

const FAQS: BrandFaq[] = [
  { q: "Wie zit er achter 79Bike?", a: "79Bike is een Chinees merk dat zich richt op het premium prijs/kwaliteit-segment. Sterke specs op papier, een uitstekend gefinishte frame en — bij de Falcon Pro — een 10 kW motor met 72V/35Ah LG-accu die je voor minder geld dan een vergelijkbare Sur-Ron of Talaria binnenhaalt." },
  { q: "Welke 79Bike modellen verkoopt EWaves?", a: "In onze webshop staan de 79Bike Falcon Pro (L1e met kenteken-optie), de Falcon GT en de Lynx; de actuele beschikbaarheid zie je hierboven. De standaard Falcon (instap) is op aanvraag leverbaar. Alle modellen worden door onze werkplaats afgesteld vóór levering." },
  { q: "Is 79Bike net zo betrouwbaar als Sur-Ron?", a: "Op specs is 79Bike opvallend concurrerend en de bouwkwaliteit van de Falcon-serie is hoog. Het merk is jonger dan Sur-Ron en de aftermarket is kleiner, maar onderdelen zijn via ons gewoon leverbaar." },
  { q: "Wat is de actieradius van een 79Bike Falcon?", a: "Met de 72V/35Ah LG-accu haalt de Falcon Pro circa 70–120 km, afhankelijk van rijmodus en terrein. In eco-stand op vlakke ondergrond zit je richting het maximum; offroad in sport-stand zakt het bereik richting 50–60 km." },
  { q: "Heeft 79Bike Falcon een kenteken?", a: "De Falcon Pro is leverbaar in een L1e uitvoering (45 km/u) die met kenteken en AM-rijbewijs de openbare weg op mag. EWaves regelt de kentekenregistratie indien gewenst." },
  { q: "Wat is de prijs van een 79Bike?", a: "De Falcon-serie zit afhankelijk van uitvoering tussen circa €4.500 en €6.000. Daarmee is 79Bike vaak voordeliger dan een vergelijkbaar uitgeruste Talaria of Sur-Ron Ultra Bee." },
  { q: "Krijg ik garantie op een 79Bike?", a: "Ja. EWaves levert fabrieksgarantie en verzorgt service en reparatie volledig in eigen huis." },
  { q: "Voor wie is 79Bike geschikt?", a: "Voor wie maximale specs voor zijn geld zoekt en geen merkfetisj heeft. Beginners en gevorderden die graag een complete machine willen zonder de premie van het Sur-Ron of Talaria label." },
];

export const Route = createFileRoute("/79bike")({
  loader: () => loadBrandHubData("79Bike"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "79bike",
    title: "79Bike Falcon kopen Nederland — Falcon Pro & GT | EWaves",
    desc: "Officieel 79Bike-dealer in Nederland. Falcon Pro met L1e-kenteken uit voorraad of op bestelling, overige modellen op aanvraag. Garantie en eigen werkplaats.",
    breadcrumbName: "79Bike",
    faqs: FAQS,
  }),
  component: BikePage79,
});

function BikePage79() {
  return (
    <BrandHub
      brand="79Bike"
      eyebrow={EYEBROW}
      title="79Bike Falcon kopen in Nederland"
      tagline="Meeste specs voor je geld."
      intro="79Bike is een merk van elektrische crossmotoren (opgericht in 2020) en de challenger in het e-crosser segment. Hoge build-kwaliteit, sterke accu, krachtige motor — en een prijs onder vergelijkbare Sur-Ron en Talaria modellen ligt."
      highlights={[
        { icon: "battery", label: "Accu", value: "72V 35Ah (LG)" },
        { icon: "gauge", label: "Vermogen", value: "tot 10 kW" },
        { icon: "shield", label: "Homologatie", value: "L1e (Falcon Pro)" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE in overleg" },
        { icon: "map", label: "Showroom", value: "Heemstede · op afspraak" },
      ]}
      bullets={[
        "Beste prijs/kwaliteit-verhouding in onze line-up",
        "LG-accucellen — bewezen kwaliteit",
        "Falcon Pro in L1e uitvoering — kenteken mogelijk",
        "Uit voorraad of op bestelling; overige modellen op aanvraag",
        "Service en onderdelen via onze eigen werkplaats",
        "Fabrieksgarantie afgehandeld door EWaves",
      ]}
      about={
        <>
          <p>
            <strong>79Bike</strong> is een Chinees merk dat zich bewust positioneert tegenover de gevestigde namen Sur-Ron en Talaria. De aanpak: dezelfde of betere componenten, een goed afgewerkt frame en een prijs die significant lager ligt. In de praktijk werkt die formule: de <strong>79Bike Falcon Pro</strong> levert 10 kW vermogen, een 72V/35Ah LG-accu en topsnelheden tot 95 km/u — voor het geld van een instap-Talaria.
          </p>
          <p>
            De nieuwste <strong>79Bike Falcon GT</strong> is sportiever afgesteld, met een agressievere geometrie en upgrade-bare vering. Voor wie minder budget heeft is er de standaard <strong>79Bike Falcon</strong> als instap (op aanvraag leverbaar). Alle Falcon-modellen delen dezelfde basis en zijn dus eenvoudig door te ontwikkelen met aftermarket-onderdelen.
          </p>
          <p>
            <strong>79Bike in Nederland</strong> is nog een nichemerk, maar groeit hard. Deze bikes verdienen meer aandacht dan ze nu krijgen. Vooral kopers die geen badge-snobisme hebben en gewoon de meeste e-crosser voor hun geld willen, komen na een testrit met een glimlach naar buiten.
          </p>
          <p>
            <strong>Kenteken?</strong> Ja — de Falcon Pro is leverbaar in L1e uitvoering, met geldige typegoedkeuring voor de openbare weg. Wij regelen de kentekenregistratie en leveren rijklaar inclusief verzekeringsadvies.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>Wie is 79Bike?</h2>
          <p>
            <strong>79Bike</strong> is een relatief jong Chinees merk (opgericht in 2020) dat zich onderscheidt door <strong>premium componenten uit Zuid-Korea en Japan</strong> tegen een lagere prijs dan gevestigde concurrenten. De keuze voor <strong>LG-accucellen</strong> in plaats van goedkopere Chinese alternatieven is de meest opvallende differentiator — die cellen zijn identiek aan wat in high-end elektrische fietsen en e-scooters wordt gebruikt en hebben een levensduur van 800+ laadcycli.
          </p>
          <p>
            Het merk heeft in korte tijd erkenning gekregen op internationale e-crosser reviews, met name in Europa waar de <strong>Falcon-serie</strong> steeds vaker als "value pick" wordt aanbevolen.
          </p>

          <h2>79Bike Falcon modellen</h2>
          <h3>79Bike Falcon (instap)</h3>
          <p>
            De standaard <strong>Falcon</strong> is 79Bike's toegangsmodel: 60V-architectuur, ~6 kW piekvermogen, hydraulische remmen en een 21"/18" wielsetup. Ideaal voor rijders die net beginnen of een tweede motor zoeken voor recreatief gebruik. De Falcon is bij EWaves op aanvraag leverbaar.
          </p>
          <h3>79Bike Falcon Pro</h3>
          <p>
            De <strong>Falcon Pro</strong> is het populairste model in de line-up. <strong>72V/35Ah LG-accu</strong>, 10 kW piekvermogen, Fast ACE USD-voorvork, hydraulische Brembo-stijl remmen en topsnelheid tot 95 km/u. Beschikbaar met <strong>L1e-homologatie</strong> voor de openbare weg. Onze werkplaats plaatst de Falcon Pro qua rijgevoel tussen de Sur-Ron Ultra Bee en Talaria Sting — maar voor minder geld.
          </p>
          <h3>79Bike Falcon GT (nieuw)</h3>
          <p>
            De nieuwste <strong>Falcon GT</strong> is sportiever afgesteld: strakkere geometrie, verbeterde koeling en een controller-update die piekprestaties langer volhoudt zonder terugregelen. Voor riders die competitief offroad willen rijden zonder direct richting de €10.000-klasse te schuiven.
          </p>

          <h2>79Bike met kenteken — L1e met kentekenprocedure</h2>
          <p>
            De <strong>Falcon Pro L1e</strong> is volledig gehomologeerd voor de Europese openbare weg. Dat betekent 45 km/u begrensd, met kenteken en verzekering rijden met een AM-rijbewijs (vanaf 16 jaar). EWaves regelt de complete registratie via de RDW; je haalt de motor rijklaar op inclusief gele plaat en groene kaart.
          </p>

          <h2>Onderhoud, service en garantie</h2>
          <p>
            Omdat 79Bike LG-cellen gebruikt, is de accu-onderhoudscyclus vergelijkbaar met Sur-Ron en Talaria — jaarlijkse check, capaciteitsmeting en firmware-update. Onze werkplaats voert alle service in-house uit en heeft de meest gevraagde onderdelen (remblokken, ketting, tandwielen, controllers) op voorraad. <strong>Garantie:</strong> volgens de voorwaarden van de fabrikant. Directe afhandeling zonder buitenlandse RMA.
          </p>

          <h2>Voor wie is een 79Bike?</h2>
          <p>
            Kies 79Bike als je <strong>maximale specs voor je budget</strong> wilt en niet vastzit aan een merknaam. De Falcon Pro is objectief een van de sterkste value picks in de markt van 2026. Vergelijk hem rechtstreeks tegen <Link to="/vergelijken/talaria-vs-79bike" className="text-brand hover:underline">Talaria</Link> of <Link to="/vergelijken/sur-ron-vs-79bike" className="text-brand hover:underline">Sur-Ron</Link>, of bekijk alle <Link to="/e-crossers" className="text-brand hover:underline">e-crossers</Link> in onze webshop.
          </p>
        </>
      }
      faqs={FAQS}

      spotlight={{
        eyebrow: "Onze topper 2026",
        title: "79Bike Falcon Pro — de e-crosser die alles wint op prijs/kwaliteit.",
        subtitle: "10 kW motor, 72V/35Ah LG-accu, Fast ACE vering en L1e-kenteken. Rijgevoel tussen Sur-Ron Ultra Bee en Talaria Sting — voor minder geld. Uit voorraad of op bestelling via EWaves in Heemstede.",
        bullets: [
          "72V · 35Ah LG-accu — 70 tot 120 km bereik",
          "10 kW piek — 0-50 km/u in ~3 sec",
          "L1e uitvoering met kenteken (openbare weg)",
          "Fast ACE USD-voorvork · hydraulische remmen",
          "Uit voorraad of op bestelling · bezorging NL · BE · DE in overleg",
          "Volledige service & garantie via eigen werkplaats",
        ],
        primaryCta: { label: "Bekijk de Falcon Pro", to: "/e-crossers/79bike-falcon-pro" },
        secondaryCta: { label: "Vergelijk met Sur-Ron", to: "/vergelijken/sur-ron-vs-79bike" },
      }}
      relatedLinks={[
        { label: "79Bike Falcon Pro — review 2026", to: "/blog/79bike-falcon-pro-review-2026" },
        { label: "79Bike Falcon Pro vs Sur-Ron Light Bee", to: "/blog/79bike-falcon-pro-vs-sur-ron-light-bee" },
        { label: "79Bike Falcon Pro kopen in Nederland", to: "/blog/79bike-falcon-pro-kopen-nederland" },
        { label: "79Bike Falcon Pro tuning & upgrades", to: "/blog/79bike-falcon-pro-tuning-upgrades" },
        { label: "79Bike vs Talaria", to: "/vergelijken/talaria-vs-79bike" },
        { label: "79Bike vs Sur-Ron", to: "/vergelijken/sur-ron-vs-79bike" },
        { label: "Beste e-crosser 2026", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats", to: "/werkplaats" },
      ]}
    />
  );
}
