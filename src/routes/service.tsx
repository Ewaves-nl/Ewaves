import { createFileRoute, Link } from "@tanstack/react-router";
import { videoObjects } from "@/lib/video-schema";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { SectionHead } from "@/components/site/EcSection";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { EcVideo } from "@/components/site/EcMedia";
import werkplaatsVideo from "@/assets/werkplaats-2.mp4.asset.json";
import { ArrowUpRight, MapPin, MessageCircle, ShieldCheck, Truck, type LucideIcon } from "lucide-react";

const SERVICE_FAQS = [
  { q: "Krijg ik garantie op een nieuwe e-crosser van EWaves?", a: "Ja. Elke nieuwe elektrische crossmotor wordt geleverd met fabrieksgarantie. Garantieafhandeling verloopt rechtstreeks via onze eigen werkplaats in Heemstede." },
  { q: "Hoe lang is de garantie op de accu?", a: "De garantie bedraagt maximaal 12 maanden, ook op de accu. Wij informeren je vooraf over de exacte voorwaarden van het gekozen model." },
  { q: "Verzorgt EWaves ook bezorging?", a: "Ja. Bezorging van motoren in NL, BE en DE gebeurt in overleg (kosten op aanvraag) en wordt persoonlijk ingepland — geen anonieme pakketdienst." },
  { q: "Kan ik proefrijden voordat ik koop?", a: "Ja, bij serieuze interesse in Heemstede. Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier." },
  { q: "Hoe vraag ik advies aan over een model?", a: "Bel, mail of WhatsApp ons direct. We adviseren persoonlijk op basis van je rijniveau, gebruik en budget." },
];

export const Route = createFileRoute("/service")({
  head: () => {
    const url = "https://ewaves.nl/service";
    const TITLE = "Service, garantie & advies e-crosser | EWaves Nederland";
    const DESC = "Service en garantie bij EWaves: nieuwe e-crossers met fabrieksgarantie, reparatie in eigen werkplaats in Heemstede en persoonlijk advies. Bezoek op afspraak.";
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
            { "@type": "WebPage", "@id": `${url}#webpage`, url, name: TITLE, description: DESC, isPartOf: { "@id": "https://ewaves.nl/#website" }, video: videoObjects([werkplaatsVideo.url]) },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://ewaves.nl" },
                { "@type": "ListItem", position: 2, name: "Service & garantie", item: url },
              ],
            },
            {
              "@type": "Service",
              "@id": `${url}#service`,
              name: "E-crosser service, garantie & advies",
              serviceType: "Verkoop, garantie en levering elektrische crossmotor",
              provider: { "@id": "https://ewaves.nl/#organization" },
              areaServed: [
                { "@type": "Country", name: "Nederland" },
                { "@type": "Country", name: "België" },
                { "@type": "Country", name: "Duitsland" },
              ],
              availableChannel: [
                { "@type": "ServiceChannel", serviceUrl: "https://ewaves.nl/contact", availableLanguage: ["nl", "en"] },
                { "@type": "ServiceChannel", serviceSmsNumber: "+31613793079", servicePhone: "+31613793079" },
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "EWaves service-diensten",
                itemListElement: [
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Fabrieksgarantie afhandeling" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Persoonlijk aankoopadvies" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Persoonlijke bezorging NL/BE/DE" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Proefrit op afspraak in Heemstede" } },
                ],
              },
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: SERVICE_FAQS.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        }),
      }],

    };
  },
  component: Service,
});

function Service() {
  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Service & garantie" }]}
          eyebrow="Service & garantie"
          title="Service en garantie voor je e-crosser"
          accent="garantie"
          tagline="Service staat bij ons voorop."
          intro="Alle nieuwe e-crossers worden geleverd met garantie. In onze eigen werkplaats kun je terecht voor onderhoud, reparatie en tuning."
          media={<EcVideo src={werkplaatsVideo.url} label="Video uit de EWaves werkplaats" />}
          mediaMode="background"
        />
        <section className="ec-section">
          <div className="ec-container ec-narrow">
            <div className="ec-card-grid">
              <Block
                icon={ShieldCheck}
                title="Garantie"
                text="Alle nieuwe modellen die wij verkopen worden geleverd met garantie. Garantieafhandeling verloopt rechtstreeks via onze werkplaats — geen omwegen, snelle communicatie."
              />
              <Block
                icon={MessageCircle}
                title="Advies"
                text="Twijfel je tussen verschillende modellen of weet je niet welke e-crosser bij jou past? Neem gerust contact op via WhatsApp, telefoon of e-mail. Wij helpen je graag verder met persoonlijk advies."
              />
              <Block
                icon={Truck}
                title="Bezorging"
                text="Wij verzorgen persoonlijke bezorging door heel Nederland, België en Duitsland. Bezorging van motoren gebeurt in overleg (kosten op aanvraag) en wordt persoonlijk ingepland — geen standaard pakketdienst."
              />
              <Block
                icon={MapPin}
                title="Bezoek op afspraak"
                text="Showroom en werkplaats in Heemstede zijn uitsluitend op afspraak open; plan via WhatsApp, telefoon of het contactformulier. Verschillende modellen zijn daar te bekijken. Bij serieuze interesse kan er proefgereden worden en kunnen bestellingen direct worden opgehaald."
              />
            </div>
            <div className="ec-panel-actions">
              <Link to="/contact" className="ec-action">
                <span>Neem contact op <ArrowUpRight aria-hidden="true" /></span>
              </Link>
              <Link to="/werkplaats" className="ec-action ec-outline">
                <span>Naar de werkplaats</span>
              </Link>
            </div>
          </div>
        </section>
        <section className="ec-section is-band">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="Veelgestelde vragen" title="Vragen over service en garantie." accent="garantie" />
            <DetailFaq faqs={SERVICE_FAQS} />
          </div>
        </section>
      </div>
    </Layout>
  );
}

function Block({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="ec-panel">
      <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
      <h2 className="mt-[18px] text-[22px] leading-tight">{title}</h2>
      <p>{text}</p>
    </div>
  );
}
