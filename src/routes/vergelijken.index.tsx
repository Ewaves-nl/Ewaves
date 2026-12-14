import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { SectionHead } from "@/components/site/EcSection";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { ArrowRight, ArrowUpRight, Trophy } from "lucide-react";
import { EcVersus, loadCompareData } from "@/components/site/CompareHub";
import { useDbProducts, type Product } from "@/lib/products";
import { brandFromPath, pickFlagship } from "@/lib/brand-media";
import { formatPrice } from "@/lib/products";
import { registrationLabel } from "@/lib/registration";
import { bestPicks, type BestPick } from "@/lib/best-picks";
import { COMPARE_ANSWER } from "@/content/answer-blocks";

const SITE = "https://ewaves.nl";
const TITLE = "Beste elektrische crossmotor 2027: alle modellen vergeleken";
const DESC = "Beste elektrische crossmotor 2027: per situatie het voordeligste model uit ons aanbod, van instap tot high-end, met L1e- of L3e-kenteken. Vergelijk de modellen.";

const FAQS = [
  { q: "Welke e-crosser is in 2026 de beste keuze?", a: "Er is geen één 'beste', de keuze hangt af van rijstijl, gebruik en budget. Voor beginners adviseren we Sur-Ron Light Bee of 79Bike Falcon. Voor gevorderden Talaria Sting MX5 of Sur-Ron Ultra Bee. Voor high-end gebruik E-Ride Pro SR of Talaria Komodo." },
  { q: "Wat is het verschil tussen Sur-Ron en Talaria?", a: "Sur-Ron is voorspelbaarder en heeft een grote aftermarket. Talaria heeft meer koppel en grotere accu's. In het instapsegment voelt Sur-Ron speelser; in het mid-segment trekt Talaria sterker uit lage snelheden." },
  { q: "Is 79Bike net zo goed als Sur-Ron of Talaria?", a: "Op specs concurrerend en bouwkwaliteit hoog. Aftermarket is kleiner, maar onderdelen leverbaar via EWaves. Vooral interessant als prijs/kwaliteit voor jou zwaarder weegt dan badge-prestige." },
  { q: "Welke e-crosser kan op kenteken?", a: "L1e-uitvoeringen (45 km/u): Sur-Ron Light Bee Z, Talaria Sting/XXX L1e, 79Bike Falcon Pro L1e. L3e (motor): bepaalde Sur-Ron Ultra Bee HP uitvoeringen. EWaves regelt registratie." },
  { q: "Wat is de gemiddelde levensduur van een e-crosser accu?", a: "Bij normaal gebruik tussen 500 en 1.000 volledige laadcycli, vergelijkbaar met 30.000–60.000 km. Vermijd langdurig op 100% laten staan en lage temperaturen om de levensduur te verlengen." },
];

export const Route = createFileRoute("/vergelijken/")({
  loader: () => loadCompareData(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${SITE}/vergelijken` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/vergelijken` }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article",
            headline: TITLE,
            description: DESC,
            url: `${SITE}/vergelijken`,
            author: { "@type": "Organization", name: "EWaves" },
            publisher: { "@id": `${SITE}/#organization` },
            datePublished: "2026-01-01",
            dateModified: new Date().toISOString().slice(0, 10),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE },
              { "@type": "ListItem", position: 2, name: "Vergelijken", item: `${SITE}/vergelijken` },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ],
      }),
    }],
  }),
  component: Page,
});

const COMPARES = [
  { slug: "talaria-vs-sur-ron", title: "Talaria vs Sur-Ron", desc: "Twee bekende namen in het mid-segment vergeleken op koppel, accu, gewicht en geschiktheid." },
  { slug: "talaria-vs-79bike", title: "Talaria vs 79Bike", desc: "Talaria's premium tegenover 79Bike's prijs/kwaliteit: wie wint per categorie?" },
  { slug: "talaria-vs-e-ride-pro", title: "Talaria vs E-Ride Pro", desc: "Talaria Sting MX5 en Komodo tegenover E-Ride Pro 3.0 en SR." },
  { slug: "sur-ron-vs-79bike", title: "Sur-Ron vs 79Bike", desc: "De gevestigde naam tegen de uitdager. Aftermarket, specs en wederverkoopwaarde." },
  { slug: "sur-ron-vs-e-ride-pro", title: "Sur-Ron vs E-Ride Pro", desc: "Light Bee en Ultra Bee tegen E-Ride Pro 2.0 SE, 3.0, 4.0 en SR." },
  { slug: "79bike-vs-e-ride-pro", title: "79Bike vs E-Ride Pro", desc: "Twee uitdagers in een markt waar Sur-Ron de maat zet." },
];

/** Situation labels for the data-derived picks (lib/best-picks.ts): the lowest-priced available model per group. */
const PICK_LABELS: Record<BestPick["key"], { tier: string; rule: string }> = {
  instap: { tier: "Instap", rule: "Voordeligste model in de categorie instap in ons aanbod." },
  gevorderd: { tier: "Gevorderd", rule: "Voordeligste model in de categorie gevorderd in ons aanbod." },
  "high-end": { tier: "High-end", rule: "Voordeligste model in de categorie high-end in ons aanbod." },
  l1e: { tier: "Met kenteken L1e (bromfiets, max. 45 km/u)", rule: "Voordeligste model in ons aanbod dat met L1e-kenteken leverbaar is." },
  l3e: { tier: "Met kenteken L3e (motorfiets)", rule: "Voordeligste model in ons aanbod dat met L3e-kenteken leverbaar is." },
  budget: { tier: "Budget", rule: "Laagste prijs van alle nieuwe modellen in ons aanbod." },
};
// TODO (eigenaar): dit overzicht volgt alleen uit categorie, kenteken en prijs. Wil je per situatie een eigen aanrader met
// onderbouwing uit de werkplaats/showroom (rijgedrag, betrouwbaarheid), lever die tekst dan aan; die mag hier bij.

/** Flagship photo per side of a "<brand>-vs-<brand>" slug. */
function compareShots(products: Product[], slug: string) {
  const [l, r] = slug.split("-vs-");
  const lb = brandFromPath(l);
  const rb = brandFromPath(r);
  return { left: lb ? pickFlagship(products, lb) : undefined, right: rb ? pickFlagship(products, rb) : undefined };
}

function Page() {
  const products = useDbProducts("e-crosser", Route.useLoaderData()?.products) ?? [];
  const top = compareShots(products, "talaria-vs-sur-ron");
  const picks = bestPicks(products);
  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Vergelijken" }]}
          eyebrow="Koopgids 2027"
          title="Beste elektrische crossmotor 2027: alle modellen vergeleken"
          accent="2027"
          intro={COMPARE_ANSWER}
          media={top.left || top.right ? <EcVersus left={top.left} right={top.right} /> : undefined}
        >
          <p className="ec-hero-intro">Een e-crosser is een elektrische crossmotor die wordt aangedreven door een accu en een elektromotor.</p>
        </EcPageHero>

        <section className="ec-section is-band" aria-labelledby="beste-keuze">
          <div className="ec-container ec-narrow">
            <SectionHead id="beste-keuze" eyebrow="Overzicht" title="Beste keuze per situatie" accent="per situatie" intro="Per situatie het voordeligste leverbare model in ons aanbod, afgeleid uit categorie, kentekenklasse en prijs. De andere modellen in dezelfde groep staan erbij." />
            <div className="ec-card-grid">
              {picks.map(({ key, winner, others }) => (
                <div key={key} className="ec-panel">
                  <p className="ec-eyebrow">{PICK_LABELS[key].tier}</p>
                  <h3 className="flex items-start gap-2.5"><Trophy className="size-5 mt-0.5 shrink-0 text-[var(--header-accent)]" aria-hidden="true" /><Link to="/e-crossers/$slug" params={{ slug: winner.slug }}>{winner.name}</Link></h3>
                  <p>{PICK_LABELS[key].rule} Prijs: {formatPrice(winner.price)}{registrationLabel(winner) ? `, kenteken: ${registrationLabel(winner)}` : ""}.</p>
                  {others.length > 0 && (
                    <p>Ook in deze groep: {(key === "budget" ? others.slice(0, 3) : others).map((o, i) => <span key={o.slug}>{i > 0 && ", "}<Link to="/e-crossers/$slug" params={{ slug: o.slug }}>{o.name}</Link> ({formatPrice(o.price)})</span>)}.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ec-container">
          <div className="ec-text-cols prose pt-10">
            <p>
              De Nederlandse e-crosser markt is in 2026 volwassen geworden. Waar je vijf jaar geleden vrijwel alleen Sur-Ron Light Bee zag, kun je nu kiezen uit tientallen modellen verdeeld over Sur-Ron, Talaria, 79Bike, E-Ride Pro en kleinere merken. Tegelijk is de keuze daardoor moeilijker geworden: de specs lijken op papier sterk op elkaar, de prijsverschillen zijn klein, en marketingclaims geven geen eerlijk beeld van het daadwerkelijke rijgedrag.
            </p>
            <p>
              Het overzicht hierboven volgt daarom alleen uit de gegevens van de modellen in ons aanbod: categorie, kentekenklasse en prijs. Twijfel je tussen modellen? In de directe vergelijkingen hieronder zetten we de merken naast elkaar, en voor persoonlijk advies kun je op afspraak langskomen in Heemstede.
            </p>
          </div>
        </section>

        <section className="ec-section">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="Vergelijken" title="Directe vergelijkingen" accent="vergelijkingen" />
            <div className="ec-card-grid cols-3">
              {COMPARES.map((c) => {
                const shots = compareShots(products, c.slug);
                return (
                <a key={c.slug} href={`/vergelijken/${c.slug}`} className="ec-link-tile is-stack ec-compare-tile">
                  <EcVersus left={shots.left} right={shots.right} compact />
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  <span className="ec-card-cta mt-auto pt-5">Vergelijk <ArrowRight aria-hidden="true" /></span>
                </a>
                );
              })}
            </div>
          </div>
        </section>

        <section className="ec-section is-band">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="FAQ" title="Veelgestelde vragen" accent="vragen" />
            <DetailFaq faqs={FAQS} />
            <div className="ec-center-cta">
              <Link to="/contact" className="ec-action"><span>Vraag persoonlijk advies <ArrowUpRight aria-hidden="true" /></span></Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
