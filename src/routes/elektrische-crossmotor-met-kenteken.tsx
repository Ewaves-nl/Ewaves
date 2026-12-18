import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { SectionHead } from "@/components/site/EcSection";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { EcProductShot } from "@/components/site/EcMedia";
import { fetchDbProducts, useDbProducts, type Product } from "@/lib/products";
import { isNewModel } from "@/lib/brand-media";
import { BRAND_PAGES, MOTOR_DELIVERY_LINE, PLATE_GUIDE, PLATE_PAGE, SITE_URL, VISIT_LINE } from "@/lib/business-facts";
import { plateGroups } from "@/lib/plate-landing";
import { PLATE_ANSWER, PLATE_DIRTBIKE, PLATE_INSURANCE, PLATE_INSURANCE_FAQ, WA_INSURANCE_URL } from "@/content/answer-blocks";
import { PLATE_FEE } from "@/lib/cart";
import { useSiteContent } from "@/lib/site-content";
import { A1_LINE, A2_LINE, AM_LINE, A_LINE, LICENCES, RDW_LICENCES_URL } from "@/lib/licence-rules";

const URL = `${SITE_URL}${PLATE_PAGE}`;
const TITLE = "Elektrische crossmotor met kenteken kopen | EWaves";
const DESC = "Elektrische crossmotor of dirtbike met kenteken kopen? Alle L1e- en L3e-modellen, uitleg over rijbewijs AM en A1, verzekering en kenteken via EWaves.";
const RDW_CATEGORIES = "https://www.rdw.nl/paginas/voertuigcategorieen";
const RDW_LICENCES = RDW_LICENCES_URL;
const fee = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(PLATE_FEE);

const names = (list: Product[]) => list.map((p) => p.name).join(", ");

function buildFaqs(products: Product[]) {
  const { l1e, l3e, both } = plateGroups(products);
  return [
    {
      q: "Welke elektrische crossmotoren met kenteken verkoopt EWaves?",
      a: `Met L1e-kenteken: ${names(l1e) || "neem contact op"}. Met L3e-kenteken: ${names(l3e) || "neem contact op"}.${both.length ? ` De ${names(both)} ${both.length === 1 ? "is" : "zijn"} als L1e of L3e leverbaar; je kiest bij bestelling.` : ""}`,
    },
    { q: "Is een dirtbike met kenteken hetzelfde als een elektrische crossmotor met kenteken?", a: "Ja. Dirtbike, crossmotor en e-crosser zijn verschillende namen voor hetzelfde type motor. Een elektrische dirtbike met kenteken heeft een L1e- of L3e-typegoedkeuring en is bij de RDW ingeschreven, zodat je ermee op de openbare weg mag." },
    { q: "Wat is het verschil tussen L1e en L3e?", a: "L1e is de categorie voor lichte tweewielers (bromfietsen) met een maximumsnelheid van 45 km/u. L3e is de categorie voor motorfietsen. Voor L1e heb je een AM-rijbewijs nodig, voor L3e een motorrijbewijs (A1, A2 of A)." },
    { q: "Welk rijbewijs heb ik nodig voor een e-crosser met L1e-kenteken?", a: `Rijbewijs AM. De minimumleeftijd is ${LICENCES.AM.minAge} jaar (bron: RDW).` },
    { q: "Welk rijbewijs heb ik nodig voor een e-crosser met L3e-kenteken?", a: `Een motorrijbewijs. ${A1_LINE}. ${A2_LINE}. A is voor onbeperkt vermogen: ${A_LINE.charAt(0).toLowerCase()}${A_LINE.slice(1)} (bron: RDW). De benodigde categorie per model staat op het kentekenbewijs/COC; EWaves adviseert je per model.` },
    PLATE_INSURANCE_FAQ,
    { q: "Regelt EWaves het kenteken?", a: `Ja. Bij een model met kentekenoptie regelen wij de kentekenregistratie via de RDW (${fee}) en leveren we de motor rijklaar af.` },
    { q: "Kan ik een e-crosser met kenteken proefrijden?", a: `Ja, in onze showroom in Heemstede. ${VISIT_LINE}` },
    { q: "Wordt een e-crosser met kenteken bezorgd?", a: `${MOTOR_DELIVERY_LINE}. Ophalen in onze showroom in Heemstede kan ook, op afspraak.` },
  ];
}

export const Route = createFileRoute("/elektrische-crossmotor-met-kenteken")({
  loader: async () => ({ products: await fetchDbProducts("e-crosser") }),
  head: ({ loaderData }) => {
    const products = loaderData?.products ?? [];
    const { l1e, l3e } = plateGroups(products);
    const unique = Array.from(new Map([...l1e, ...l3e].map((p) => [p.slug, p])).values());
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: URL },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESC },
      ],
      links: [{ rel: "canonical", href: URL }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "CollectionPage", "@id": `${URL}#collection`, name: TITLE, url: URL, description: DESC, isPartOf: { "@id": `${SITE_URL}/#website` } },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "E-crossers", item: `${SITE_URL}/e-crossers` },
                { "@type": "ListItem", position: 3, name: "Met kenteken", item: URL },
              ],
            },
            ...(unique.length ? [{
              "@type": "ItemList",
              "@id": `${URL}#itemlist`,
              name: "Elektrische crossmotoren met kenteken bij EWaves",
              numberOfItems: unique.length,
              itemListElement: unique.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/e-crossers/${p.slug}` })),
            }] : []),
            {
              "@type": "FAQPage",
              mainEntity: buildFaqs(products).map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            },
          ],
        }),
      }],
    };
  },
  component: PlatePage,
});

function ModelSection({ id, eyebrow, title, accent, intro, list, both }: { id: string; eyebrow: string; title: string; accent: string; intro: string; list: Product[]; both: Set<string> }) {
  if (!list.length) return null;
  return (
    <section id={id} className="ec-section scroll-mt-28">
      <div className="ec-container">
        <SectionHead eyebrow={eyebrow} title={title} accent={accent} intro={intro} />
        <div className="ec-model-grid">
          {list.map((p) => <ECrosserModelCard key={p.slug} product={p} plateText={both.has(p.slug) ? "L1e of L3e" : undefined} />)}
        </div>
      </div>
    </section>
  );
}

function PlatePage() {
  const data = Route.useLoaderData();
  const products = useDbProducts("e-crosser", data?.products) ?? [];
  const { l1e, l3e, both } = plateGroups(products);
  const bothSlugs = new Set(both.map((p) => p.slug));
  const faqs = buildFaqs(products);
  const { company } = useSiteContent();
  const wa = `https://wa.me/${company.whatsapp.replace(/\D/g, "")}`;
  const shot = [...l3e, ...l1e].find((p) => p.imageUrl && isNewModel(p));

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-plate">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "E-crossers", to: "/e-crossers" }, { label: "Met kenteken" }]}
          eyebrow="Kenteken · L1e en L3e"
          title="Elektrische crossmotor met kenteken kopen"
          accent="met kenteken"
          intro={PLATE_ANSWER}
          media={shot ? <EcProductShot product={shot} eager /> : undefined}
        >
          <p className="ec-hero-intro">Een elektrische crossmotor met kenteken is een e-crosser met een Europese typegoedkeuring (L1e of L3e) die bij de RDW is ingeschreven, zodat je er legaal mee op de openbare weg mag — ook wel een elektrische dirtbike met kenteken genoemd.</p>
          <div className="home-hero-actions">
            <a href="#l1e" className="ec-action"><span>L1e-modellen <ArrowRight aria-hidden="true" /></span></a>
            <a href="#l3e" className="ec-action ec-outline"><span>L3e-modellen</span></a>
          </div>
        </EcPageHero>

        <ModelSection id="l1e" eyebrow="L1e · bromfiets" title="Met L1e-kenteken (bromfiets, max. 45 km/u)" accent="L1e-kenteken" intro="Lichte tweewielers met een maximumsnelheid van 45 km/u, te rijden met een AM-rijbewijs." list={l1e} both={bothSlugs} />
        <ModelSection id="l3e" eyebrow="L3e · motorfiets" title="Met L3e-kenteken (motorfiets)" accent="L3e-kenteken" intro="Motorfietsen voor de openbare weg, te rijden met een motorrijbewijs (A1, A2 of A)." list={l3e} both={bothSlugs} />

        <section className="ec-section is-band" aria-labelledby="l1e-vs-l3e">
          <div className="ec-container">
            <SectionHead id="l1e-vs-l3e" eyebrow="Uitleg" title="L1e of L3e: wat is het verschil?" accent="L1e of L3e" />
            <div className="ec-card-grid">
              <div className="ec-panel">
                <p className="ec-eyebrow">L1e</p>
                <h3 className="mt-2">Bromfiets</h3>
                <ul className="ec-list mt-4">
                  <li>Lichte tweewieler/bromfiets met een maximumsnelheid van 45 km/u</li>
                  <li>{AM_LINE}</li>
                </ul>
              </div>
              <div className="ec-panel">
                <p className="ec-eyebrow">L3e</p>
                <h3 className="mt-2">Motorfiets</h3>
                <ul className="ec-list mt-4">
                  <li>{A1_LINE}</li>
                  <li>{A2_LINE}</li>
                  <li>A (onbeperkt vermogen): {A_LINE} (<a href={RDW_LICENCES} target="_blank" rel="noopener noreferrer">bron: RDW</a>)</li>
                </ul>
              </div>
            </div>
            <div className="prose ec-readable mt-8 ec-local">
              <p>
                De benodigde rijbewijscategorie per model staat op het kentekenbewijs/COC. Twijfel je welk rijbewijs bij welk model past? EWaves adviseert je per model. Bronnen: RDW — <a href={RDW_CATEGORIES} target="_blank" rel="noopener noreferrer">voertuigcategorieën</a> en <a href={RDW_LICENCES} target="_blank" rel="noopener noreferrer">rijbewijscategorieën</a>.
              </p>
              <p>
                Uitgebreider lezen? In de <a href={PLATE_GUIDE}>kentekengids: L1e of L3e uitgelegd</a> lees je alles over de categorieën. Over verzekeren lees je meer in <Link to="/blog/$slug" params={{ slug: "verzekering-elektrische-crossmotor" }}>verzekering voor een elektrische crossmotor</Link>, en over leeftijden in <Link to="/blog/$slug" params={{ slug: "hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor" }}>hoe oud moet je zijn voor een elektrische crossmotor</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="ec-section" aria-labelledby="dirtbike-verzekering">
          <div className="ec-container">
            <SectionHead id="dirtbike-verzekering" eyebrow="Goed om te weten" title="Dirtbike met kenteken en verzekering" accent="met kenteken" />
            <div className="ec-card-grid">
              <div className="ec-panel">
                <p className="ec-eyebrow">Dirtbike</p>
                <h3 className="mt-2">Elektrische dirtbike met kenteken</h3>
                <p className="mt-4">{PLATE_DIRTBIKE}</p>
              </div>
              <div className="ec-panel">
                <p className="ec-eyebrow">Verzekering</p>
                <h3 className="mt-2">WA-verzekering verplicht</h3>
                <p className="mt-4">{PLATE_INSURANCE} (<a href={WA_INSURANCE_URL} target="_blank" rel="noopener noreferrer" className="underline">bron: Rijksoverheid</a>)</p>
              </div>
            </div>
          </div>
        </section>

        <section className="ec-section is-band" aria-labelledby="ewaves-regelt">
          <div className="ec-container">
            <SectionHead id="ewaves-regelt" eyebrow="Rijklaar" title="Wat EWaves voor je regelt" accent="regelt" />
            <ul className="ec-list cols-2 max-w-4xl">
              <li>Kenteken en RDW-registratie ({fee} bij een model met kentekenoptie)</li>
              <li>Rijklaar afgeleverd, vooraf gecontroleerd in onze eigen werkplaats</li>
              <li>{MOTOR_DELIVERY_LINE}</li>
              <li>Onderhoud en garantie in eigen werkplaats Heemstede</li>
            </ul>
            <section className="ec-help mt-10">
              <div>
                <p className="ec-eyebrow">Proefrit · Heemstede</p>
                <h2 className="mt-3">Plan een proefrit op afspraak</h2>
                <p>{VISIT_LINE}</p>
              </div>
              <div className="ec-help-actions">
                <Link to="/contact" className="ec-action"><span>Plan proefrit <ArrowUpRight aria-hidden="true" /></span></Link>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="ec-action ec-outline"><span><MessageCircle aria-hidden="true" /> WhatsApp</span></a>
              </div>
            </section>
          </div>
        </section>

        <section className="ec-section">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="FAQ" title="Veelgestelde vragen over e-crossers met kenteken" accent="kenteken" />
            <DetailFaq faqs={faqs} />
          </div>
        </section>

        <section className="ec-section is-band">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="Verder kijken" title="Merken en meer" accent="Merken" />
            <div className="ec-card-grid cols-3">
              <a href="/e-crossers" className="ec-link-tile"><h3 className="!text-[16px]">Alle e-crossers</h3><ArrowRight aria-hidden="true" /></a>
              {BRAND_PAGES.map((b) => (
                <a key={b.to} href={b.to} className="ec-link-tile"><h3 className="!text-[16px]">{b.brand}</h3><ArrowRight aria-hidden="true" /></a>
              ))}
              <a href={PLATE_GUIDE} className="ec-link-tile"><h3 className="!text-[16px]">Kentekengids L1e/L3e</h3><ArrowRight aria-hidden="true" /></a>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
