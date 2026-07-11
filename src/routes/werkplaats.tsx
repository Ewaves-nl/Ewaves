import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import altisSigma from "@/assets/altis-sigma-showroom.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";

const werkplaatsVideos = [altisSigma.url, talariaKomodo.url, talariaSting.url, bike79Falcon.url];

function VideoGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {werkplaatsVideos.map((src) => (
        <video
          key={src}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          className="w-full aspect-[9/16] rounded-2xl object-cover bg-surface border border-border"
        />
      ))}
    </div>
  );
}


export const Route = createFileRoute("/werkplaats")({
  head: () => {
    const url = "https://ewaves.nl/werkplaats";
    const TITLE = "Werkplaats elektrische crossmotor — onderhoud, reparatie & tuning | EWaves";
    const DESC = "Eigen werkplaats in Heemstede voor onderhoud, reparatie, tuning en garantieafhandeling van Sur-Ron, Talaria, E-Ride Pro en andere e-crossers. Specialisten met jarenlange ervaring.";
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
              "@type": ["AutoRepair", "LocalBusiness"],
              "@id": `${url}#autorepair`,
              name: "EWaves Werkplaats",
              url,
              telephone: "+31613793079",
              areaServed: ["NL", "BE", "DE"],
              address: { "@type": "PostalAddress", streetAddress: "Cruquiusweg", addressLocality: "Heemstede", postalCode: "2103 LS", addressCountry: "NL" },
              openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:30", closes: "17:00" }],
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
              mainEntity: [
                { "@type": "Question", name: "Wat kost een onderhoudsbeurt voor mijn Sur-Ron of Talaria?", acceptedAnswer: { "@type": "Answer", text: "Een standaard onderhoudsbeurt kost vanaf €99. Hierin zit een complete check van banden, ketting, remmen, accu-diagnose en softwarecheck. Extra onderdelen worden vooraf besproken." } },
                { "@type": "Question", name: "Repareren jullie ook e-crossers die ergens anders zijn gekocht?", acceptedAnswer: { "@type": "Answer", text: "Ja. We werken aan alle merken (Sur-Ron, Talaria, E-Ride Pro, 79Bike en meer) — ook grijze import. Garantieafhandeling geldt alleen voor bij ons gekochte modellen." } },
                { "@type": "Question", name: "Hoe lang duurt een reparatie gemiddeld?", acceptedAnswer: { "@type": "Answer", text: "Kleine reparaties zijn vaak dezelfde dag klaar. Complexe diagnose of onderdelen op bestelling kan 3-10 werkdagen duren; we koppelen altijd een verwachte einddatum terug." } },
                { "@type": "Question", name: "Kunnen jullie mijn Sur-Ron ombouwen naar 72V?", acceptedAnswer: { "@type": "Answer", text: "Ja, 72V-conversies voor de Light Bee X voeren we regelmatig uit — inclusief passende controller, accu-upgrade en herprogrammering. Vraag een offerte op maat." } },
                { "@type": "Question", name: "Krijg ik een vervangende motor tijdens de reparatie?", acceptedAnswer: { "@type": "Answer", text: "Op aanvraag en afhankelijk van beschikbaarheid kunnen we een leen-e-crosser regelen bij grote reparaties of langere garantietrajecten." } },
              ],
            },
          ],
        }),
      }],
    };
  },
  component: Werkplaats,
});

function Werkplaats() {
  const services = [
    { title: "Onderhoud", desc: "Periodiek onderhoud volgens specificatie van het merk." },
    { title: "Reparatie", desc: "Diagnose en reparatie van elektrische en mechanische storingen." },
    { title: "Tuning", desc: "Performance upgrades en setup naar jouw rijstijl." },
    { title: "Garantie", desc: "Garantieafhandeling voor alle bij ons gekochte nieuwe modellen." },
  ];
  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Werkplaats" }]} />
      </div>
      <PageHeader
        eyebrow="Werkplaats"
        title="Eigen werkplaats voor jouw e-crosser."
        description="In onze werkplaats werken specialisten met jarenlange ervaring in tweewielers. Van klein onderhoud tot complete tuning."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <VideoGrid />
          <div>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold leading-tight">
              Service zoals het hoort.
            </h2>
            <p className="mt-5 text-foreground/70 leading-relaxed">
              Wij combineren technische kennis uit 6+ jaar tweewielerervaring met
              specialisatie in elektrische aandrijflijnen. Snelle doorlooptijden,
              eerlijk advies, scherpe prijzen.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <div
                  key={s.title}
                  className="rounded-2xl border border-border bg-surface p-5"
                >
                  <div className="font-display text-lg font-semibold">{s.title}</div>
                  <p className="mt-1 text-sm text-foreground/60">{s.desc}</p>
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="mt-8 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Maak een afspraak
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
