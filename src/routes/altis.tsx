import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";
import { SectionHead } from "@/components/site/EcSection";
import { formatPrice, type Product } from "@/lib/products";
import { registrationLabel } from "@/lib/registration";
import { MOTOR_DELIVERY_LINE, PLATE_GUIDE, PLATE_PAGE, VISIT_LINE } from "@/lib/business-facts";

const EYEBROW = "Officieel Altis-dealer in Nederland";
const TITLE = "Altis kopen | officieel dealer | EWaves";
const DESC = "Officieel Altis-dealer in Nederland: Altis Sigma en Altis Omega met L3e-kenteken, originele Altis-onderdelen en onderhoud in eigen werkplaats.";
const MODEL_SLUGS = { sigma: "altis-sigma", omega: "altis-omega" } as const;

/** Display tidy-up of stored spec text only ("+- 23.000 W" → "± 23.000 W", drops a leading "Accu:"). */
const tidy = (v?: string) => (v ?? "").replace(/^\s*accu:\s*/i, "").replace(/\+\s*-\s*/g, "± ").trim();

type Lite = Pick<Product, "slug" | "name" | "power" | "battery" | "weight" | "topSpeed" | "street" | "specs" | "price">;

function altisModels(products: Lite[] | undefined) {
  const list = products ?? [];
  return {
    sigma: list.find((p) => p.slug === MODEL_SLUGS.sigma),
    omega: list.find((p) => p.slug === MODEL_SLUGS.omega),
  };
}

function buildFaqs(products: Lite[] | undefined, names: string[]): BrandFaq[] {
  const { sigma, omega } = altisModels(products);
  const list = Array.from(new Set(names));
  const plates = [sigma, omega].filter(Boolean).map((p) => registrationLabel(p as Lite));
  const allL3e = plates.length > 0 && plates.every((l) => l === "L3e");
  const diff = sigma && omega
    ? `Volgens de productgegevens heeft de Sigma ${tidy(sigma.power)} vermogen, een ${tidy(sigma.battery)} accu en een gewicht van ${tidy(sigma.weight)}. De Omega heeft ${tidy(omega.power)} vermogen, een ${tidy(omega.battery)} accu en weegt ${tidy(omega.weight)}. De Omega is het topmodel (flagship) van Altis.`
    : "Bekijk de specificaties per model hierboven.";
  return [
    { q: "Welke Altis modellen verkoopt EWaves?", a: list.length ? `Actueel in ons aanbod: ${list.join(", ")}. Alle modellen worden vóór levering gecontroleerd in onze eigen werkplaats in Heemstede.` : "Zie het actuele aanbod hierboven." },
    { q: "Wat is het verschil tussen de Altis Sigma en de Altis Omega?", a: diff },
    { q: "Mag een Altis op de openbare weg?", a: allL3e ? "Ja — de Altis Sigma en Altis Omega zijn bij EWaves in L3e-uitvoering leverbaar, met kenteken en motorrijbewijs." : "Neem contact op met EWaves voor de kentekenmogelijkheden per model." },
    { q: "Welk rijbewijs heb ik nodig voor een Altis?", a: "Voor een L3e-motorfiets heb je een motorrijbewijs nodig (A1, A2 of A, afhankelijk van het vermogen). Welke categorie voor jouw model geldt, staat op het kentekenbewijs/COC; EWaves adviseert je per model." },
    { q: "Verkoopt EWaves ook Altis-onderdelen?", a: "Ja. In onze webshop staan originele Altis Powersports-onderdelen voor de Sigma en Sigma MX. Laten monteren kan in onze eigen werkplaats in Heemstede." },
    { q: "Krijg ik garantie op een nieuwe Altis?", a: "Ja. Nieuwe modellen worden geleverd met fabrieksgarantie; EWaves handelt de garantie af vanuit de eigen werkplaats in Heemstede." },
    { q: "Kan ik een Altis proefrijden?", a: `Ja, in onze showroom in Heemstede. ${VISIT_LINE}` },
    { q: "Levert EWaves Altis ook in België of Duitsland?", a: `Ja. ${MOTOR_DELIVERY_LINE}. Ophalen in onze showroom in Heemstede kan ook, op afspraak.` },
  ];
}

export const Route = createFileRoute("/altis")({
  loader: () => loadBrandHubData("Altis"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "altis",
    title: TITLE,
    desc: DESC,
    breadcrumbName: "Altis",
    faqs: buildFaqs(loaderData?.products, loaderData?.productList?.map((p) => p.name) ?? []),
  }),
  component: AltisPage,
});

/** Sigma vs Omega, built only from the stored product fields. */
function AltisComparison({ products }: { products: Lite[] }) {
  const { sigma, omega } = altisModels(products);
  if (!sigma || !omega) return null;
  const rows: [string, (p: Lite) => string][] = [
    ["Vermogen", (p) => tidy(p.power)],
    ["Accu", (p) => tidy(p.battery)],
    ["Gewicht", (p) => tidy(p.weight)],
    ["Topsnelheid", (p) => tidy(p.topSpeed)],
    ["Kenteken", (p) => registrationLabel(p) ?? "Op aanvraag"],
    ["Prijs", (p) => formatPrice(p.price)],
  ];
  return (
    <section className="ec-section" aria-labelledby="altis-verschil">
      <div className="ec-container">
        <SectionHead id="altis-verschil" eyebrow="Sigma vs Omega" title="Het verschil tussen Altis Sigma en Omega" accent="Sigma en Omega" intro="De belangrijkste gegevens van beide modellen naast elkaar, zoals ze in ons aanbod staan." />
        <div className="ec-table-wrap">
          <table className="ec-table">
            <thead>
              <tr><th scope="col">Specificatie</th><th scope="col" className="is-accent">{sigma.name}</th><th scope="col" className="is-accent">{omega.name}</th></tr>
            </thead>
            <tbody>
              {rows.map(([label, get]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className={label === "Prijs" ? "is-price" : undefined}>{get(sigma) || "—"}</td>
                  <td className={label === "Prijs" ? "is-price" : undefined}>{get(omega) || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ec-card-grid mt-8">
          <div className="ec-panel">
            <p className="ec-eyebrow">Voor wie?</p>
            <h3 className="mt-2"><Link to="/e-crossers/$slug" params={{ slug: sigma.slug }}>{sigma.name}</Link></h3>
            <p className="mt-3">Voor riders die het uiterste uit hun e-crosser willen halen, met een licht, gesmeed aluminium frame voor stabiliteit en wendbaarheid. In ons aanbod ingedeeld als gevorderd model.</p>
          </div>
          <div className="ec-panel">
            <p className="ec-eyebrow">Voor wie?</p>
            <h3 className="mt-2"><Link to="/e-crossers/$slug" params={{ slug: omega.slug }}>{omega.name}</Link></h3>
            <p className="mt-3">Het flagship van Altis, gebouwd voor serieuze motocross, veeleisend terrein en competitiegebruik, met rijmodi tot en met Race. In ons aanbod ingedeeld als high-end model.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function AltisPage() {
  const { productList, products } = Route.useLoaderData();
  const faqs = buildFaqs(products, productList.map((p) => p.name));
  return (
    <BrandHub
      brand="Altis"
      showPromotionalClaims={false}
      showHelp
      eyebrow={EYEBROW}
      title="Altis kopen in Nederland"
      tagline="Robuust en serieus."
      intro="Altis (Altis Powersports) is een merk van high-performance elektrische crossmotoren. EWaves is officieel Altis-dealer en verkoopt de Altis Sigma en het topmodel Altis Omega, met L3e-kenteken, originele onderdelen en service in onze eigen werkplaats in Heemstede."
      highlights={[
        { icon: "battery", label: "Accu", value: "97,2V — 144V (35Ah)" },
        { icon: "gauge", label: "Vermogen", value: "± 23 kW — 51/61 kW" },
        { icon: "shield", label: "Kenteken", value: "L3e" },
        { icon: "wrench", label: "Onderdelen", value: "Originele Altis-onderdelen" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE in overleg" },
        { icon: "map", label: "Showroom", value: "Heemstede · op afspraak" },
      ]}
      bullets={[
        "Altis Sigma en Altis Omega in onze webshop",
        "L3e-kenteken, registratie via de RDW geregeld",
        "Originele Altis Powersports-onderdelen voor de Sigma en Sigma MX",
        "Onderhoud en garantie via onze eigen werkplaats",
        "Bezorging in NL, BE en DE in overleg (kosten op aanvraag)",
        "Showroom in Heemstede, uitsluitend op afspraak",
      ]}
      showPriceTable={false}
      afterModels={<AltisComparison products={products} />}
      about={
        <>
          <p>
            De <strong>Altis Sigma</strong> is een high-performance elektrische dirtbike, gebouwd voor serieuze offroad prestaties. Het lichte, gesmede aluminium frame geeft stabiliteit en wendbaarheid; het krachtige 98V-systeem, het hoge koppel en de geavanceerde elektronica maken hem geschikt voor riders die het uiterste uit hun e-crosser willen halen.
          </p>
          <p>
            De <strong>Altis Omega</strong> is het flagship van Altis en gebouwd voor maximale prestaties op professioneel niveau. Met zijn 144V-platform, hoge koppel en geavanceerde rijmodi is hij ontworpen voor serieuze motocross en veeleisend terrein.
          </p>
          <p>
            Bij EWaves koop je beide modellen met <strong>L3e-kenteken</strong>. Wij regelen de registratie, leveren rijklaar af en verzorgen onderhoud, reparatie en garantie in onze eigen werkplaats in Heemstede.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>Altis met kenteken (L3e)</h2>
          <p>
            De Altis Sigma en Altis Omega staan bij ons als <strong>L3e-uitvoering</strong> in het aanbod. L3e is de categorie voor motorfietsen: je rijdt ermee op de openbare weg met kenteken en een motorrijbewijs (A1, A2 of A, afhankelijk van het vermogen). Welke rijbewijscategorie voor jouw model nodig is, staat op het kentekenbewijs/COC; wij adviseren je per model. EWaves regelt de kentekenregistratie via de RDW.
          </p>
          <p>
            Meer weten? Bekijk alle <Link to={PLATE_PAGE} className="text-brand hover:underline">elektrische crossmotoren met kenteken</Link> of lees de <a href={PLATE_GUIDE} className="text-brand hover:underline">kentekengids: L1e of L3e uitgelegd</a>.
          </p>

          <h2>Onderhoud in onze werkplaats</h2>
          <p>
            Onderhoud, reparatie en garantieafhandeling van je Altis doen we in onze eigen <Link to="/werkplaats" className="text-brand hover:underline">werkplaats in Heemstede</Link>. {VISIT_LINE}
          </p>

          <h2>Altis-onderdelen</h2>
          <p>
            In onze webshop vind je originele Altis Powersports-onderdelen voor de Sigma en Sigma MX (2025, Limited en 2026). Bestel ze online of laat ze monteren in onze werkplaats. <Link to="/onderdelen" search={{ merk: "altis" }} className="text-brand hover:underline">Bekijk alle Altis-onderdelen →</Link>
          </p>
        </>
      }
      faqs={faqs}
      relatedLinks={[
        { label: "Elektrische crossmotor met kenteken", to: PLATE_PAGE },
        { label: "Altis-onderdelen", to: "/onderdelen?merk=altis" },
        { label: "Kenteken: L1e of L3e uitgelegd", to: PLATE_GUIDE },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Onze werkplaats", to: "/werkplaats" },
        { label: "Beste elektrische crossmotor 2027", to: "/vergelijken" },
      ]}
    />
  );
}
