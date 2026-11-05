import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";


const FAQS: BrandFaq[] = [
  { q: "Is een Sur-Ron echt zo betrouwbaar als iedereen zegt?", a: "Ja. Sur-Ron is sinds 2018 in Europa actief en heeft inmiddels een uitgebreid netwerk van onderdelen en aftermarket-support. De Light Bee X is een van de meest geteste e-crossers ter wereld, met een bewezen track record." },
  { q: "Welke Sur-Ron modellen verkoopt EWaves?", a: "Zie het actuele aanbod hierboven." },
  { q: "Wat is het verschil tussen Sur-Ron Light Bee en Ultra Bee?", a: "De Light Bee X is het lichte instapmodel (circa 60 kg, 6 kW). De Ultra Bee HP 2025 weegt 85 kg, heeft 18 kW (21 kW turbo), een 74V 60Ah accu, L3e-kenteken en bredere offroad-banden. De Ultra Bee voelt meer als een echte motorcross." },
  { q: "Mag een Sur-Ron op de openbare weg?", a: "Alleen met geldige typegoedkeuring (L1e of L3e), kenteken en bijpassend rijbewijs. De Ultra Bee HP is in bepaalde uitvoeringen als L3e te leveren. Vraag ons naar de actuele status per model." },
  { q: "Wat is de actieradius van een Sur-Ron?", a: "De Light Bee X rijdt 40–80 km per lading. De Ultra Bee haalt 80–120 km afhankelijk van rijstijl. Met sport-stand en zwaar offroad-gebruik daalt het bereik aanzienlijk; in eco-stand op vlakke ondergrond haal je het maximum." },
  { q: "Wat kost het onderhoud van een Sur-Ron?", a: "Beduidend lager dan een benzinecrosser. Geen olie, geen versnellingsbak, geen luchtfilter. Standaard service in onze werkplaats kost vanaf circa €99,- voor een check-up; remmen, banden en ketting zijn de grootste slijtdelen." },
  { q: "Krijg ik garantie op een Sur-Ron via EWaves?", a: "Ja. Officiële fabrieksgarantie, afgehandeld door ons — niet door een buitenlandse partij. Daardoor heb je geen verzendgedoe en zijn reparaties snel geregeld." },
  { q: "Kan ik mijn oude motor inruilen voor een Sur-Ron?", a: "Inruil is bespreekbaar. Stuur foto's, kilometerstand en uitvoering via WhatsApp of het contactformulier en wij doen een vrijblijvende taxatie." },
];


function withModelFaq(faqs: BrandFaq[], names: string[] | undefined): BrandFaq[] {
  const list = Array.from(new Set(names ?? []));
  const a = list.length
    ? `Actueel in ons aanbod: ${list.join(", ")}. Alle modellen worden vóór levering gecontroleerd in onze eigen werkplaats in Heemstede.`
    : "Zie het actuele aanbod hierboven. Alle modellen worden vóór levering gecontroleerd in onze eigen werkplaats in Heemstede.";
  return faqs.map((f) => (f.q === "Welke Sur-Ron modellen verkoopt EWaves?" ? { ...f, a } : f));
}

export const Route = createFileRoute("/sur-ron")({
  loader: () => loadBrandHubData("Sur-Ron"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "sur-ron",
    title: "Sur-Ron kopen Nederland — Light Bee, Ultra Bee | EWaves",
    desc: "Sur-Ron dealer Nederland. Light Bee X, Storm Bee, Ultra Bee en Ultra Bee HP 2025 direct uit voorraad. Eigen werkplaats, garantie, levering NL/BE/DE.",
    breadcrumbName: "Sur-Ron",
    faqs: withModelFaq(FAQS, loaderData?.productList?.map((p) => p.name)),
  }),
  component: SurRonPage,
});

function SurRonPage() {
  const { productList } = Route.useLoaderData();
  const faqs = withModelFaq(FAQS, productList.map((p) => p.name));
  return (
    <BrandHub
      brand="Sur-Ron"
      eyebrow="Merk"
      title="Sur-Ron — de pionier van de elektrische crosser."
      intro="Sur-Ron is sinds 2018 dé naam binnen de e-crosser scene. Bewezen techniek, breed onderdelennetwerk en een aftermarket waar je vrijwel alles voor kunt vinden. Van compacte Light Bee tot zware Ultra Bee."
      highlights={[
        { icon: "battery", label: "Accu", value: "50V — 74V (tot 60Ah)" },
        { icon: "gauge", label: "Vermogen", value: "5 — 18 kW (21 kW turbo)" },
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
            Voor wie meer wil, zijn er de zwaardere modellen. De <strong>Sur-Ron Storm Bee</strong> en met name de <strong>Ultra Bee</strong> en <strong>Ultra Bee HP 2025</strong> zijn volwaardige offroad-motoren met USD-vering en grote 19/21" wielen. De Ultra Bee HP 2025 levert 18 kW (21 kW turbo), heeft een 74V 60Ah accu, weegt 85 kg en is leverbaar als L3e. Onze werkplaats heeft de Ultra Bee HP uitgebreid getest en concludeert: dit is de meest complete Sur-Ron tot nu toe.
          </p>
          <p>
            <strong>Sur-Ron in Nederland</strong> wordt vaak gekocht door rijders die zekerheid willen. Het merk bestaat lang, parts zijn overal te krijgen, en de community deelt actief kennis. Bij EWaves regelen we kenteken, garantie, ombouw en service onder één dak. Of je nu een Light Bee als trail-speeltje wilt of een Ultra Bee HP met L3e-kenteken — we leveren rijklaar.
          </p>
          <p>
            <strong>Vergelijking met andere merken:</strong> Sur-Ron is conservatiever afgesteld dan een Talaria of E-Ride Pro, maar daardoor ook voorspelbaarder en betrouwbaarder. Voor wie minder ervaring heeft of een trouwe daily wil, is Sur-Ron vaak de veiligste keuze. Wie maximaal koppel zoekt, kijkt eerder naar Talaria of E-Ride Pro SR.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>De geschiedenis van Sur-Ron</h2>
          <p>
            <strong>Sur-Ron</strong> werd in 2014 opgericht in <strong>Chongqing (China)</strong> door een team ingenieurs met een achtergrond in racemotoren en accutechnologie. Het merk kreeg wereldwijd bekendheid met de introductie van de <strong>Light Bee</strong> in 2018 — een lichte elektrische crossmotor die de brug sloeg tussen mountainbike en motocross. In korte tijd werd Sur-Ron dé referentie voor de "e-crosser"-categorie en fungeert nu als benchmark waaraan concurrenten als Talaria, E-Ride Pro en 79Bike zich meten.
          </p>
          <p>
            De R&amp;D en assemblage vinden nog altijd plaats in China, maar Sur-Ron werkt samen met gerenommeerde toeleveranciers: <strong>Farasis Energy</strong> voor de accucellen, <strong>KKE</strong> en <strong>DNM</strong> voor vering, en eigen ontwikkelde <strong>PMSM-motoren</strong>. Sinds 2022 is er ook officiële Europese homologatie voor meerdere modellen, waardoor rijden met kenteken in Nederland juridisch geregeld is.
          </p>

          <h2>Sur-Ron modellen — welke past bij jou?</h2>
          <h3>Sur-Ron Light Bee X (60V · 6 kW · ~60 kg)</h3>
          <p>
            De <strong>Light Bee X</strong> is het instapmodel en direct het populairste model van EWaves. Met een gewicht van slechts 60 kg voelt hij eerder als een zware fiets dan als een motor. Ideaal voor jonge rijders (12+), voor trail-gebruik, of als tweede motor in de schuur. De <strong>60V/32Ah accu</strong> levert 40–80 km bereik afhankelijk van rijstijl. In eco-stand haal je richting 80 km, in sport-stand met veel volle acceleratie kom je rond de 40 km uit.
          </p>
          <h3>Sur-Ron Storm Bee (F / S)</h3>
          <p>
            De <strong>Storm Bee</strong> is de eerste "grote" Sur-Ron: 22 pk, 45 Nm koppel op de motoras (~380 Nm op het achterwiel), 105 km/u top. Gebouwd voor riders die van de Light Bee komen en meer willen. De <strong>Storm Bee F</strong> is de offroad-versie, de <strong>Storm Bee S</strong> heeft L3e-homologatie zodat je met kenteken en A1/A2-rijbewijs de weg op mag.
          </p>
          <h3>Sur-Ron Ultra Bee &amp; Ultra Bee HP 2025</h3>
          <p>
            De <strong>Ultra Bee</strong> is Sur-Ron's antwoord op de Talaria XXX en E-Ride Pro SR. Een volwaardig crossmotor-frame met 19"/21" wielen en KKE USD-voorvork. De nieuwe <strong>Ultra Bee HP 2025</strong> levert 18 kW (21 kW turbo), heeft een 74V 60Ah accu, weegt 85 kg, is leverbaar als L3e en voegt een sterkere controller, verbeterde koeling en een herzien remsysteem toe — voor onze werkplaats de meest complete Sur-Ron ooit.
          </p>

          <h2>Sur-Ron met kenteken in Nederland</h2>
          <p>
            De juridische status van elektrische crossmotoren is verwarrend voor veel kopers. Kort samengevat: zonder kenteken mag je <strong>alleen op eigen terrein</strong> rijden. Voor de openbare weg heb je typegoedkeuring nodig — bij Sur-Ron beschikbaar in twee categorieën:
          </p>
          <ul>
            <li><strong>L1e-B</strong> — bromfiets-categorie, max 45 km/u, AM-rijbewijs vanaf 16 jaar, gele plaat.</li>
            <li><strong>L3e</strong> — motorfiets-categorie, geen snelheidslimiet, A1/A2-rijbewijs afhankelijk van vermogen, witte plaat.</li>
          </ul>
          <p>
            EWaves regelt de <strong>volledige kentekenprocedure</strong> via de RDW — inclusief COC-papieren, keuring en plaatinstallatie. Dat voorkomt de gebruikelijke valkuilen bij grijze import waarbij achteraf blijkt dat een motor niet geregistreerd kan worden.
          </p>

          <h2>Onderhoud, garantie en tuning</h2>
          <p>
            Een grote sterkte van Sur-Ron ten opzichte van benzine-crossers is <strong>lage onderhoudskosten</strong>. Geen olie, geen luchtfilter, geen versnellingsbak. Slijtdelen beperken zich tot ketting, tandwielen, remblokken en banden. Onze werkplaats in Heemstede voert de <strong>standaard service (vanaf €99)</strong> uit, verzorgt garantieclaims direct bij de fabrikant, en installeert veelgevraagde upgrades zoals de <strong>ASI BAC8000-controller</strong>, sterkere veren, of een <strong>72V-conversie</strong> voor de Light Bee.
          </p>
          <p>
            <strong>Garantie:</strong> 12 maanden fabrieksgarantie op frame, accu en elektronica. Reparaties gebeuren in-house — geen weken wachten op internationale RMA-procedures.
          </p>

          <h2>Voor wie is een Sur-Ron?</h2>
          <p>
            Sur-Ron is de <strong>veilige keuze</strong>: bewezen techniek, ruime onderdelenvoorraad en de grootste aftermarket-community wereldwijd. Kies Sur-Ron als je waarde hecht aan betrouwbaarheid, voorspelbaar rijgedrag en directe service. Ben je op zoek naar het scherpste koppel of de laagste prijs per pk? Dan zijn <Link to="/talaria" className="text-brand hover:underline">Talaria</Link> of <Link to="/e-ride-pro" className="text-brand hover:underline">E-Ride Pro</Link> mogelijk beter passend — vergelijk ze rechtstreeks via onze <Link to="/vergelijken" className="text-brand hover:underline">vergelijkingspagina's</Link>.
          </p>
        </>
      }
      faqs={faqs}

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
