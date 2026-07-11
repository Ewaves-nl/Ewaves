import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

const SERVICE_FAQS = [
  { q: "Krijg ik garantie op een nieuwe e-crosser van EWaves?", a: "Ja. Elke nieuwe elektrische crossmotor wordt geleverd met fabrieksgarantie. Garantieafhandeling verloopt rechtstreeks via onze eigen werkplaats in Heemstede." },
  { q: "Hoe lang is de garantie op de accu?", a: "De accu-garantie verschilt per merk en model, maar bedraagt doorgaans 12 tot 24 maanden. Wij informeren je vooraf over de exacte voorwaarden van het gekozen model." },
  { q: "Verzorgt EWaves ook bezorging?", a: "Ja, EWaves bezorgt persoonlijk door heel Nederland, België en Duitsland. Bestellingen worden in overleg ingepland — geen anonieme pakketdienst." },
  { q: "Kan ik proefrijden voordat ik koop?", a: "Bij serieuze interesse is proefrijden mogelijk op afspraak in Heemstede." },
  { q: "Hoe vraag ik advies aan over een model?", a: "Bel, mail of WhatsApp ons direct. We adviseren persoonlijk op basis van je rijniveau, gebruik en budget." },
];

export const Route = createFileRoute("/service")({
  head: () => {
    const url = "https://ewaves.nl/service";
    const TITLE = "Service, garantie & advies e-crosser | EWaves Nederland";
    const DESC = "Service en garantie staan bij EWaves voorop. Alle nieuwe elektrische crossmotoren met garantie, eigen werkplaats voor reparatie en onderhoud, persoonlijk advies via WhatsApp, telefoon of e-mail.";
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
      <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Service & garantie" }]} />
      </div>
      <PageHeader
        eyebrow="Service & garantie"
        title="Service staat bij ons voorop."
        description="Alle nieuwe e-crossers worden geleverd met garantie. In onze eigen werkplaats kun je terecht voor onderhoud, reparatie en tuning. Wij hebben elk model uitgebreid getest."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 space-y-12">
          <Block
            title="Garantie"
            text="Alle nieuwe modellen die wij verkopen worden geleverd met garantie. Garantieafhandeling verloopt rechtstreeks via onze werkplaats — geen omwegen, snelle communicatie."
          />
          <Block
            title="Advies"
            text="Twijfel je tussen verschillende modellen of weet je niet welke e-crosser bij jou past? Neem gerust contact op via WhatsApp, telefoon of e-mail. Wij helpen je graag verder met persoonlijk advies."
          />
          <Block
            title="Bezorging"
            text="Wij verzorgen snelle en persoonlijke bezorging door heel Nederland, België en Duitsland. Bestellingen worden in overleg ingepland en persoonlijk geleverd — geen standaard pakketdienst."
          />
          <Block
            title="Bezoek op afspraak"
            text="Verschillende modellen zijn op afspraak te bekijken bij onze locatie in Heemstede. Bij serieuze interesse kan er proefgereden worden en kunnen bestellingen direct worden opgehaald."
          />
          <div className="pt-4">
            <Link
              to="/contact"
              className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Neem contact op
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

function Block({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-8 lg:p-10">
      <h2 className="font-display text-2xl lg:text-3xl font-semibold">{title}</h2>
      <p className="mt-3 text-foreground/70 leading-relaxed max-w-3xl">{text}</p>
    </div>
  );
}
