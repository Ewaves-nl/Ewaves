import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";

const EYEBROW = "Officieel Talaria-dealer in Nederland";

const FAQS: BrandFaq[] = [
  { q: "Wat maakt Talaria anders dan Sur-Ron?", a: "Talaria-modellen hebben doorgaans meer koppel, een grotere accu en een agressievere geometrie dan vergelijkbare Sur-Ron-modellen. Sur-Ron is iets lichter en speelser; Talaria voelt steviger en heeft meer trekkracht op losse ondergrond." },
  { q: "Welke Talaria modellen verkoopt EWaves?", a: "Zie het actuele aanbod hierboven." },
  { q: "Is een Talaria geschikt voor de openbare weg?", a: "Bepaalde Talaria-uitvoeringen zijn als L1e (45 km/u) gehomologeerd en mogen met kentekenplaat en bromfietsrijbewijs (AM) op de openbare weg. Vraag voor het bestellen altijd naar de actuele homologatiestatus per model." },
  { q: "Wat is de actieradius van een Talaria?", a: "Afhankelijk van model en rijstijl ligt het bereik tussen 50 en 110 km. De grotere accu's (40Ah+) en zuinige eco-stand verlengen de actieradius merkbaar. Voor lange tochten kun je een reserve-accu meenemen." },
  { q: "Hoeveel onderhoud heeft een Talaria?", a: "Veel minder dan een benzine-crossmotor. Geen olie verversen, geen versnellingsbak, geen luchtfilter. Wel periodiek controleren: ketting, remmen, banden, vering en accu. EWaves voert standaardonderhoud uit in eigen werkplaats." },
  { q: "Krijg ik garantie op een nieuwe Talaria?", a: "Ja. Elke nieuwe Talaria wordt geleverd met fabrieksgarantie, en EWaves verzorgt de garantieafhandeling rechtstreeks vanuit Heemstede — geen gedoe met buitenlandse importeurs." },
  { q: "Kan ik een Talaria proefrijden?", a: "Ja, in onze showroom in Heemstede. Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier." },
  { q: "Levert EWaves Talaria ook in België of Duitsland?", a: "Ja. Bezorging in NL, BE en DE in overleg (kosten op aanvraag). Ophalen in onze showroom in Heemstede kan ook, op afspraak." },
];


function withModelFaq(faqs: BrandFaq[], names: string[] | undefined): BrandFaq[] {
  const list = Array.from(new Set(names ?? []));
  const a = list.length
    ? `Actueel in ons aanbod: ${list.join(", ")}. Alle modellen worden vóór levering gecontroleerd in onze eigen werkplaats in Heemstede.`
    : "Zie het actuele aanbod hierboven. Alle modellen worden vóór levering gecontroleerd in onze eigen werkplaats in Heemstede.";
  const more = " Andere Talaria modellen, zoals de XXX en X3, zijn op aanvraag leverbaar.";
  return faqs.map((f) => (f.q === "Welke Talaria modellen verkoopt EWaves?" ? { ...f, a: a + more } : f));
}

export const Route = createFileRoute("/talaria")({
  loader: () => loadBrandHubData("Talaria"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "talaria",
    title: "Talaria kopen | officieel dealer | EWaves",
    desc: "Officieel Talaria-dealer in Nederland. Sting MX5 en Komodo uit voorraad of op bestelling; XXX en X3 op aanvraag leverbaar. Eigen werkplaats en garantie.",
    breadcrumbName: "Talaria",
    faqs: withModelFaq(FAQS, loaderData?.productList?.map((p) => p.name)),
  }),
  component: TalariaPage,
});

function TalariaPage() {
  const { productList } = Route.useLoaderData();
  const faqs = withModelFaq(FAQS, productList.map((p) => p.name));
  return (
    <BrandHub
      brand="Talaria"
      eyebrow={EYEBROW}
      title="Talaria kopen in Nederland"
      tagline="Krachtig, lichtgewicht, no-nonsense."
      intro="Talaria is een Chinees merk van elektrische crossmotoren, opgericht in 2019, en uitgegroeid tot de directe concurrent van Sur-Ron in het mid- tot high-end segment. Meer koppel, grotere accu en stevigere bouw — gericht op riders die meer willen dan een instapmodel."
      highlights={[
        { icon: "battery", label: "Accu", value: "72V — 97V (tot 45Ah)" },
        { icon: "gauge", label: "Vermogen", value: "tot 32 kW (Komodo)" },
        { icon: "shield", label: "Homologatie", value: "L1e / L3e" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE in overleg" },
        { icon: "map", label: "Showroom", value: "Heemstede · op afspraak" },
      ]}
      bullets={[
        "Sting MX5 en Komodo uit voorraad of op bestelling; andere modellen op aanvraag",
        "Vooraf gecontroleerd en afgesteld in eigen werkplaats",
        "Fabrieksgarantie via EWaves, niet via een buitenlandse importeur",
        "Optioneel met kenteken — direct rijklaar gemaakt",
        "Reserveonderdelen op voorraad voor de meeste modellen",
        "Bezorging in NL, BE en DE in overleg (kosten op aanvraag)",
      ]}
      about={
        <>
          <p>
            <strong>Talaria</strong> is het Chinese merk dat sinds 2020 razendsnel terrein wint in het Europese e-crosser-segment. Waar Sur-Ron pioneer was, heeft Talaria die formule verder doorontwikkeld: meer koppel, grotere accu en een stuggere geometrie die op losse ondergrond beter grip houdt. Het merk richt zich uitdrukkelijk op offroad-rijders die een serieuze opvolger zoeken van een benzine 125cc.
          </p>
          <p>
            In onze webshop staan de <strong>Talaria Sting MX5</strong> (instap-tot-gevorderd, met 72V 40Ah accu) en het nieuwste vlaggenschip, de <strong>Talaria Komodo</strong> — een high-end e-crosser met agressieve geometrie en een merkbaar hoger trekvermogen dan zijn voorgangers. De <strong>Talaria XXX</strong> (sportief, hogere topsnelheid en doorgewerkte vering) is op aanvraag leverbaar.
          </p>
          <p>
            <strong>Talaria in Nederland</strong> betekent voor veel kopers ook: importzekerheid. Door rechtstreeks via EWaves te kopen heb je geen risico op grijze import, weet je dat het serienummer schoon is en regelen wij garantie, onderdelen en eventueel kentekenregistratie volledig zelf. Onze werkplaats in Heemstede helpt met setup-tips, reparaties en advies over welk model bij jouw rijstijl past.
          </p>
          <p>
            <strong>Geschikt voor de openbare weg?</strong> Bepaalde Talaria-uitvoeringen zijn als L1e (45 km/u) gehomologeerd en mogen met kenteken en AM-rijbewijs op de weg. Niet-gehomologeerde modellen rijd je op privéterrein of een crosscircuit. Wij adviseren je per model wat in jouw situatie kan.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>De opkomst van Talaria</h2>
          <p>
            <strong>Talaria Electric</strong> werd opgericht in 2019 en groeide binnen drie jaar uit tot een van de best verkopende elektrische crossmerken in Europa. Waar Sur-Ron de pioniersrol vervulde, positioneerde Talaria zich bewust als <strong>"de sterkere alternatieve keuze"</strong> — grotere accu's, meer koppel op het achterwiel en een frame dat qua geometrie dichter bij een klassieke motocross ligt. Die strategie werkte: in landen als Nederland, Duitsland en Frankrijk is Talaria voor veel offroad-riders inmiddels het merk van eerste keuze.
          </p>
          <p>
            Talaria is opgezet als samenwerking tussen ex-ingenieurs van grote Chinese motorfabrikanten en Europese distributeurs. Dat verklaart waarom de kwaliteitsstandaarden (lasnaden, kabelrouting, IP-rating) merkbaar strakker liggen dan bij veel andere Aziatische e-crossmerken.
          </p>

          <h2>Talaria modellen — de volledige line-up</h2>
          <h3>Talaria Sting MX4 &amp; MX5</h3>
          <p>
            De <strong>Sting</strong> is Talaria's populairste model en de directe concurrent van de Sur-Ron Light Bee. De Sting MX5 staat in onze webshop; de MX4 is op aanvraag leverbaar. De <strong>Sting MX5</strong> heeft een 72V 40Ah accu, weegt 76 kg en haalt ca. 80 km (fabrieksopgave), en is leverbaar met L1e-kenteken. Standaard geleverd met vetgemonteerde 19"/19" wielen, hydraulische remmen en een geüpdatete controller die vloeiender gasrespons geeft dan eerdere versies.
          </p>
          <h3>Talaria XXX</h3>
          <p>
            De <strong>XXX</strong> is de sportieve upgrade met doorgewerkte vering. De XXX is bij EWaves op aanvraag leverbaar; vraag ons naar de actuele specificaties.
          </p>
          <h3>Talaria X3 &amp; Komodo</h3>
          <p>
            De <strong>X3</strong> en het vlaggenschip <strong>Komodo</strong> vertegenwoordigen Talaria's high-end aanbod. De Komodo: 32 kW, 97V 45Ah accu (ca. 4.374 Wh), 98 kg, L3e. Verder geavanceerde app-connectiviteit en een frame dat is doorontwikkeld voor race-omstandigheden. De Komodo staat in onze webshop, de X3 is op aanvraag leverbaar. De Komodo wordt door onze werkplaats aangeraden voor rijders die van een 250cc-benzinemotor overstappen.
          </p>

          <h2>Talaria met kenteken — L1e uitvoeringen</h2>
          <p>
            Meerdere Talaria-modellen zijn beschikbaar met <strong>L1e-B homologatie</strong> (bromfietscategorie, max 45 km/u). Met een <strong>AM-rijbewijs</strong> (vanaf 16 jaar) mag je hiermee de openbare weg op. EWaves regelt de volledige kentekenprocedure via de RDW: COC-papieren, keuring en gele plaat inbegrepen. Voor de zwaardere Talaria's onderzoeken we per aanvraag of <strong>L3e-registratie</strong> mogelijk is; dat vereist een motorrijbewijs (A1, A2 of A, afhankelijk van het vermogen) maar geeft je onbeperkte snelheid op de weg.
          </p>

          <h2>Onderhoud, tuning en garantie</h2>
          <p>
            Talaria's zijn ontworpen op relatief lage service-intervallen. Onze werkplaats adviseert een <strong>jaarlijkse check-up</strong> waarbij ketting, remmen, vering, remleidingen, wielspaken en accu worden nagekeken. Populaire aftermarket-upgrades die we regelmatig installeren zijn <strong>sterkere veren</strong>, een <strong>72V-conversie</strong> voor de Sting, en <strong>rugsteun/onderbescherming</strong>.
          </p>
          <p>
            <strong>Garantie:</strong> volgens de voorwaarden van de fabrikant. Alle garantieclaims lopen rechtstreeks via EWaves — geen buitenlandse RMA-procedures.
          </p>

          <h2>Voor wie is een Talaria?</h2>
          <p>
            Kies Talaria als je meer koppel, meer bereik en een steviger frame wilt dan een Sur-Ron Light Bee kan bieden — zonder direct naar de allerzwaarste (en duurdere) modellen te grijpen. Voor beginners is de <strong>Sting MX5</strong> ideaal; voor gevorderden de <strong>XXX</strong>; en voor de meest veeleisende rijders de <strong>Komodo</strong>. Twijfel je nog tussen merken? Bekijk onze <Link to="/vergelijken/talaria-vs-sur-ron" className="text-brand hover:underline">Talaria vs Sur-Ron vergelijking</Link> of <Link to="/vergelijken/talaria-vs-e-ride-pro" className="text-brand hover:underline">Talaria vs E-Ride Pro</Link>.
          </p>
        </>
      }
      faqs={faqs}

      relatedLinks={[
        { label: "Talaria vs Sur-Ron — welke kies je?", to: "/vergelijken/talaria-vs-sur-ron" },
        { label: "Talaria vs 79Bike", to: "/vergelijken/talaria-vs-79bike" },
        { label: "Talaria vs E-Ride Pro", to: "/vergelijken/talaria-vs-e-ride-pro" },
        { label: "Beste elektrische crossmotor 2027", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Onze werkplaats", to: "/werkplaats" },
      ]}
    />
  );
}
