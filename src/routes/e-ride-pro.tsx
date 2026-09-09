import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandProducts, type BrandFaq } from "@/components/site/BrandHub";

const FAQS: BrandFaq[] = [
  { q: "Wat maakt E-Ride Pro uniek?", a: "E-Ride Pro is een Europees ontwikkeld merk dat zich richt op snelle, lichte e-crossers met merkbaar meer vermogen in piekstand dan de meeste concurrenten. De E-Ride Pro SR levert tot 25 kW piekvermogen — vergelijkbaar met een 250cc benzine-crosser." },
  { q: "Welke E-Ride Pro modellen verkoopt EWaves?", a: "Wij voeren de E-Ride Pro 2.0 (instap), E-Ride Pro 3.0 (gevorderd) en het vlaggenschip E-Ride Pro SR. Alle modellen zijn door ons zelf maandenlang gereden en getest." },
  { q: "Is E-Ride Pro geschikt voor beginners?", a: "De E-Ride Pro 2.0 is een prima instapper met genoeg vermogen om mee te groeien. De SR is uitdrukkelijk voor ervaren rijders — het vermogen is intens. Wij adviseren beginners de 2.0 of een Sur-Ron Light Bee." },
  { q: "Hoe snel is een E-Ride Pro SR?", a: "De SR haalt afhankelijk van afstelling 95–110 km/u en heeft een acceleratie die met een 250cc benzine-crosser kan concurreren. Voor offroad gebruik is dit indrukwekkend bij een gewicht van rond de 70 kg." },
  { q: "Wat is de actieradius van een E-Ride Pro?", a: "De 2.0 en 3.0 halen 60–100 km per lading; de SR ligt afhankelijk van rijstijl tussen 50 en 90 km. De SR's koppel maakt zuinig rijden wat lastig — wie elke krachtsexplosie gebruikt, ziet het bereik snel zakken." },
  { q: "Mag een E-Ride Pro op de openbare weg?", a: "Niet zonder kentekenregistratie. Bepaalde E-Ride Pro modellen zijn in L1e uitvoering te bestellen voor de openbare weg; de pure offroad SR is bedoeld voor privéterrein en crosscircuit." },
  { q: "Krijg ik garantie op E-Ride Pro via EWaves?", a: "Ja. EWaves regelt garantie, service en reparatie volledig in eigen werkplaats. Wij hebben deze modellen zelf duizenden kilometers gereden, dus we kennen de zwakke en sterke punten." },
  { q: "Is E-Ride Pro duurder dan Sur-Ron?", a: "De E-Ride Pro 2.0 en 3.0 zitten in dezelfde prijsklasse als Sur-Ron Light Bee en Ultra Bee. De SR is duurder, maar levert ook merkbaar meer prestaties dan een standaard Ultra Bee." },
];

export const Route = createFileRoute("/e-ride-pro")({
  loader: () => loadBrandProducts("E-Ride Pro").then((productList) => ({ productList })),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "e-ride-pro",
    title: "E-Ride Pro kopen Nederland — 2.0, 3.0, SR | EWaves",
    desc: "E-Ride Pro dealer Nederland. Pro 2.0, Pro 3.0 en de high-performance E-Ride Pro SR. Door ons zelf getest, met garantie en service uit eigen werkplaats.",
    breadcrumbName: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: ERidePage,
});

function ERidePage() {
  return (
    <BrandHub
      brand="E-Ride Pro"
      eyebrow="Merk"
      title="E-Ride Pro — Europees vermogen, race-DNA."
      intro="E-Ride Pro bouwt snelle, lichte e-crossers die wedijveren met benzine 250cc-machines. Vooral de SR levert bizar piekvermogen voor zijn gewicht. Door ons maandenlang gereden, en met overtuiging in de line-up opgenomen."
      highlights={[
        { icon: "battery", label: "Accu", value: "72V (config per model)" },
        { icon: "gauge", label: "Vermogen", value: "tot 25 kW (SR piek)" },
        { icon: "shield", label: "Homologatie", value: "Offroad / L1e" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE" },
        { icon: "map", label: "Showroom", value: "Heemstede" },
      ]}
      bullets={[
        "Europees ontwikkeld — race-DNA",
        "SR-model: 25 kW piek, vergelijkbaar met 250cc benzine",
        "Lichtgewicht frame, perfect uitgebalanceerd",
        "Door EWaves zelf 6+ maanden gereden vóór release",
        "Onderdelen en service via onze werkplaats",
        "Fabrieksgarantie via EWaves",
      ]}
      about={
        <>
          <p>
            <strong>E-Ride Pro</strong> is een ander verhaal dan Sur-Ron of Talaria. Waar die merken zich richten op een breed publiek, mikt E-Ride Pro vol op rijders die maximale prestaties willen uit een lichte e-crosser. De <strong>E-Ride Pro SR</strong> is daarvan het beste voorbeeld: 25 kW piekvermogen op een frame van rond de 70 kg geeft een vermogen/gewicht-verhouding die je elders alleen vindt op duurdere race-machines.
          </p>
          <p>
            Voor wie minder extreem wil beginnen zijn er de <strong>E-Ride Pro 2.0</strong> en <strong>3.0</strong>. De 2.0 is een toegankelijke offroad e-crosser met genoeg power voor 90% van de rijders; de 3.0 zit qua karakter tussen 2.0 en SR in, met sterkere accu en betere vering.
          </p>
          <p>
            <strong>E-Ride Pro in Nederland</strong> wint terrein onder ervaren motorcrossers die de overstap naar elektrisch maken. Het karakter is sportief en direct — niet de meest forgiving keuze voor pure beginners, maar wel een machine die je niet snel ontgroeit. Bij EWaves hebben we elk model zelf duizenden kilometers gereden voor we het in het assortiment opnamen. Die ervaring vertaalt zich naar realistisch advies over welk model bij welke rijstijl past.
          </p>
          <p>
            <strong>Onderhoud:</strong> de SR vraagt door zijn hogere vermogen iets meer aandacht voor remmen, banden en ketting. Wij doen standaard service en upgrades vanuit onze werkplaats.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>Het verhaal achter E-Ride Pro</h2>
          <p>
            <strong>E-Ride Pro</strong> is een van de weinige e-crossermerken met daadwerkelijke <strong>Europese R&amp;D-wortels</strong>. Het merk werd opgezet door een team met achtergrond in Europese enduro-racerij en zocht van meet af aan de grens op tussen "elektrische fiets met veel vermogen" en "volwaardige elektrische crossmotor". Die filosofie zie je terug in elk model: agressievere geometrie, sportievere afstelling en piekvermogens die veel groter zijn dan wat je gewend bent van Aziatische concurrenten.
          </p>
          <p>
            Assemblage vindt plaats in Azië onder Europese kwaliteitscontrole. Elke E-Ride Pro die bij ons binnenkomt gaat eerst door onze werkplaats voor een uitgebreide pre-delivery inspectie — koppels, remleidingen, vering en accu-diagnose worden allemaal handmatig gecontroleerd.
          </p>

          <h2>E-Ride Pro modellen — 2.0, 3.0 en SR</h2>
          <h3>E-Ride Pro 2.0</h3>
          <p>
            De <strong>2.0</strong> is het instapmodel: 72V-architectuur, betrouwbare offroad-vering, 60–100 km bereik en genoeg vermogen (~8 kW piek) om te leren en door te groeien. Ideaal voor rijders die serieuzer willen dan een Sur-Ron Light Bee maar de SR nog te veel vinden.
          </p>
          <h3>E-Ride Pro 3.0</h3>
          <p>
            De <strong>3.0</strong> is een upgrade op alle vlakken: grotere accu, sterkere controller, betere KKE-vering en verbeterde ergonomie. In onze werkplaats is dit vaak de meest gekozen "middle ground" — meer performance zonder de compromissen die de SR van beginners vraagt.
          </p>
          <h3>E-Ride Pro SR</h3>
          <p>
            De <strong>SR</strong> is de reden dat E-Ride Pro als merk internationaal opvalt. <strong>Tot 25 kW piekvermogen</strong> op een frame van ~70 kg geeft een acceleratie die vergelijkbaar is met een 250cc benzine-crosser. Dit is een motor voor ervaren rijders — zeker geen instapper. Onze werkplaats levert de SR standaard met sterkere remblokken en een geoptimaliseerde ketting-set voor het extra koppel.
          </p>

          <h2>E-Ride Pro op de weg — wat kan er?</h2>
          <p>
            De pure SR is een <strong>offroad-machine</strong> en niet bedoeld voor de openbare weg — deze rijd je op eigen terrein of een crosscircuit. Voor de 2.0 en 3.0 zijn er per aanvraag <strong>L1e-uitvoeringen</strong> mogelijk (45 km/u, gele plaat, AM-rijbewijs). Wij bespreken per situatie welke route juridisch haalbaar is en verzorgen de kentekenprocedure via de RDW.
          </p>

          <h2>Onderhoud, upgrades en garantie</h2>
          <p>
            E-Ride Pro's — vooral de SR — vragen door hun hogere vermogen iets meer service dan een Sur-Ron Light Bee: <strong>vaker remblok-controle</strong>, aandacht voor ketting-slijtage en periodieke controle van de vering. Onze werkplaats voert de <strong>jaarlijkse service (vanaf €99)</strong> uit en installeert veelgevraagde upgrades zoals <strong>race-vering</strong>, <strong>zwaardere remschijven</strong> en <strong>protection kits</strong>. <strong>Garantie:</strong> 12 maanden fabrieksgarantie op frame, accu en elektronica — volledig via ons afgehandeld.
          </p>

          <h2>Voor wie is een E-Ride Pro?</h2>
          <p>
            Kies E-Ride Pro als je een <strong>race-DNA</strong> zoekt en je niet laat afschrikken door meer vermogen dan strikt nodig. De 2.0 en 3.0 zijn breed inzetbaar; de SR is voor ervaren rijders die de overstap maken vanaf een benzine 250cc. Twijfel je? Vergelijk direct met <Link to="/vergelijken/sur-ron-vs-e-ride-pro" className="text-brand hover:underline">Sur-Ron</Link> of <Link to="/vergelijken/talaria-vs-e-ride-pro" className="text-brand hover:underline">Talaria</Link>, of neem <Link to="/contact" className="text-brand hover:underline">contact op</Link> voor een testrit in Heemstede.
          </p>
        </>
      }
      faqs={FAQS}

      relatedLinks={[
        { label: "E-Ride Pro vs Talaria", to: "/vergelijken/talaria-vs-e-ride-pro" },
        { label: "E-Ride Pro vs Sur-Ron", to: "/vergelijken/sur-ron-vs-e-ride-pro" },
        { label: "Beste e-crosser 2026", to: "/vergelijken" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats", to: "/werkplaats" },
        { label: "Onze blog", to: "/blog" },
      ]}
    />
  );
}
