import { createFileRoute, Link } from "@tanstack/react-router";
import { videoObjects } from "@/lib/video-schema";
import { NAP, SHOWROOM_LINE, VISIT_LINE } from "@/lib/business-facts";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { WORKSHOP_ANSWER } from "@/content/answer-blocks";
import { SectionHead } from "@/components/site/EcSection";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { ArrowUpRight, Gauge, MessageCircle, ShieldCheck, Wrench, Zap } from "lucide-react";
import altisSigma from "@/assets/altis-sigma-showroom.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";
import { videoPoster } from "@/lib/video-posters";

const werkplaatsVideos = [altisSigma.url, talariaKomodo.url, talariaSting.url, bike79Falcon.url];

function VideoGrid() {
  return (
    <div className="ec-video-grid">
      {werkplaatsVideos.map((src) => (
        <video
          key={src}
          src={src}
          poster={videoPoster(src)}
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
        />
      ))}
    </div>
  );
}


const WERKPLAATS_FAQS = [
  { q: "Wat kost een onderhoudsbeurt voor mijn Sur-Ron of Talaria?", a: "Een standaard onderhoudsbeurt omvat een complete check van banden, ketting, remmen, accu-diagnose en softwarecheck. Extra onderdelen worden vooraf besproken." },
  { q: "Repareren jullie ook e-crossers die ergens anders zijn gekocht?", a: "Ja. We werken aan alle merken (Sur-Ron, Talaria, E-Ride Pro, 79Bike en meer) — ook grijze import. Garantieafhandeling geldt alleen voor bij ons gekochte modellen." },
  { q: "Hoe lang duurt een reparatie gemiddeld?", a: "Kleine reparaties zijn vaak dezelfde dag klaar. Complexe diagnose of onderdelen op bestelling kan 3-10 werkdagen duren; we koppelen altijd een verwachte einddatum terug." },
  { q: "Kunnen jullie mijn Sur-Ron ombouwen naar 72V?", a: "Ja, 72V-conversies voor de Light Bee X voeren we regelmatig uit — inclusief passende controller, accu-upgrade en herprogrammering. Vraag een offerte op maat." },
  { q: "Krijg ik een vervangende motor tijdens de reparatie?", a: "Op aanvraag en afhankelijk van beschikbaarheid kunnen we een leen-e-crosser regelen bij grote reparaties of langere garantietrajecten." },
];

export const Route = createFileRoute("/werkplaats")({
  head: () => {
    const url = "https://ewaves.nl/werkplaats";
    const TITLE = "Werkplaats e-crosser — onderhoud & reparatie | EWaves";
    const DESC = "Eigen werkplaats in Heemstede voor onderhoud, reparatie, tuning en garantie van Sur-Ron, Talaria, E-Ride Pro en 79Bike. Uitsluitend op afspraak; plan je beurt.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", "@id": `${url}#webpage`, url, name: TITLE, description: DESC, isPartOf: { "@id": "https://ewaves.nl/#website" }, video: videoObjects(werkplaatsVideos) },
            {
              "@type": ["AutoRepair", "LocalBusiness"],
              "@id": `${url}#autorepair`,
              name: "EWaves Werkplaats",
              url,
              telephone: NAP.phoneTel,
              areaServed: ["NL", "BE", "DE"],
              email: NAP.email,
              description: SHOWROOM_LINE,
              address: { "@type": "PostalAddress", streetAddress: NAP.street, addressLocality: NAP.city, postalCode: NAP.postalCode, addressRegion: "Noord-Holland", addressCountry: "NL" },
              hasMap: NAP.mapsUrl,
              priceRange: "€49 - €499",
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Werkplaats-diensten e-crosser",
                itemListElement: [
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Onderhoudsbeurt e-crosser", description: "Complete check: banden, ketting, remmen, accu-diagnose, softwarecheck." }, price: "99", priceCurrency: "EUR" },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Reparatie & diagnose", description: "Elektrische en mechanische storingen, controller/motor-analyse." } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Tuning & upgrades", description: "Controllerupgrade, sterkere veren, 72V-conversie Sur-Ron, remupgrade." } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Garantieafhandeling", description: "Directe afhandeling van fabrieksgarantie voor bij ons gekochte modellen." } },
                ],
              },
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: WERKPLAATS_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            },
          ],
        }),
      }],
    };
  },
  component: Werkplaats,
});

/** Labour rate as agreed for the service price list (work time × hourly rate). */
const RATES = [
  { label: "Uurtarief werkplaats", value: "€ 100 excl. BTW (€ 121 incl. BTW)" },
  { label: "Prijsberekening", value: "Werktijd × uurtarief, afgerond op € 5" },
  { label: "Minimumbedrag", value: "€ 20" },
  { label: "Onderdelen", value: "Niet inbegrepen — apart berekend" },
];

function Werkplaats() {
  const services = [
    { icon: Wrench, title: "Onderhoud", desc: "Periodiek onderhoud volgens specificatie van het merk." },
    { icon: Zap, title: "Reparatie", desc: "Diagnose en reparatie van elektrische en mechanische storingen." },
    { icon: Gauge, title: "Tuning", desc: "Performance upgrades en setup naar jouw rijstijl." },
    { icon: ShieldCheck, title: "Garantie", desc: "Garantieafhandeling voor alle bij ons gekochte nieuwe modellen." },
  ];
  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Werkplaats" }]}
          eyebrow="Werkplaats"
          title="Werkplaats voor elektrische crossmotoren in Heemstede"
          accent="Werkplaats"
          tagline="Eigen werkplaats voor jouw e-crosser."
          intro={`${WORKSHOP_ANSWER} In onze werkplaats werken specialisten met jarenlange ervaring in tweewielers.`}
        />
        <section className="ec-section">
          <div className="ec-container ec-split">
            <VideoGrid />
            <div>
              <SectionHead eyebrow="Werkplaats Heemstede" title="Service zoals het hoort." accent="zoals het hoort" />
              <p className="ec-lead -mt-4">
                Wij combineren technische kennis uit 6+ jaar tweewielerervaring met
                specialisatie in elektrische aandrijflijnen. Snelle doorlooptijden,
                eerlijk advies, scherpe prijzen.
              </p>
              <div className="ec-card-grid mt-8">
                {services.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="ec-panel">
                    <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                ))}
              </div>
              <div className="ec-panel-actions">
                <Link to="/contact" className="ec-action">
                  <span>Maak een afspraak <ArrowUpRight aria-hidden="true" /></span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="ec-section is-band" aria-labelledby="tarieven-heading">
          <div className="ec-container ec-narrow">
            <SectionHead id="tarieven-heading" eyebrow="Tarieven" title="Wat kost de werkplaats?" accent="werkplaats" intro="Werkzaamheden rekenen we af op basis van de werktijd." />
            <div className="ec-table-wrap">
              <table className="ec-table">
                <thead><tr><th scope="col">Onderdeel</th><th scope="col">Tarief</th></tr></thead>
                <tbody>
                  {RATES.map((r) => (
                    <tr key={r.label}><td>{r.label}</td><td className={r.label === "Uurtarief werkplaats" ? "is-price" : undefined}>{r.value}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="ec-section">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="Veelgestelde vragen" title="Vragen over de werkplaats." accent="werkplaats" />
            <DetailFaq faqs={WERKPLAATS_FAQS} />
          </div>
        </section>

        <div className="ec-container">
          <section className="ec-help">
            <div><p className="ec-eyebrow">Afspraak maken</p><h2 className="mt-3">Plan je onderhoud of reparatie.</h2><p>Van klein onderhoud tot complete tuning — bel, app of stuur een bericht en we plannen je e-crosser in. {VISIT_LINE}</p></div>
            <div className="ec-help-actions">
              <Link to="/contact" className="ec-action"><span>Maak een afspraak <ArrowUpRight aria-hidden="true" /></span></Link>
              <a href="https://wa.me/31613793079" target="_blank" rel="noopener noreferrer" className="ec-action ec-outline"><span><MessageCircle aria-hidden="true" />WhatsApp</span></a>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
