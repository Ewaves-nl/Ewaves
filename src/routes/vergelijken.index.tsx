import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ArrowRight } from "lucide-react";

const SITE = "https://ewaves.nl";
const TITLE = "Beste elektrische crosser 2026 — vergelijking & koopadvies | EWaves";
const DESC = "Welke e-crosser past bij jou? Vergelijking van Sur-Ron, Talaria, 79Bike en E-Ride Pro op vermogen, accu, prijs, gebruik en homologatie. Eerlijk advies door EWaves.";

const FAQS = [
  { q: "Welke e-crosser is in 2026 de beste keuze?", a: "Er is geen één 'beste' — de keuze hangt af van rijstijl, gebruik en budget. Voor beginners adviseren we Sur-Ron Light Bee of 79Bike Falcon. Voor gevorderden Talaria Sting MX5 of Sur-Ron Ultra Bee. Voor high-end gebruik E-Ride Pro SR of Talaria Komodo." },
  { q: "Wat is het verschil tussen Sur-Ron en Talaria?", a: "Sur-Ron is voorspelbaarder en heeft de grootste aftermarket. Talaria heeft meer koppel en grotere accu's. In het instapsegment voelt Sur-Ron speelser; in het mid-segment trekt Talaria sterker uit lage snelheden." },
  { q: "Is 79Bike net zo goed als Sur-Ron of Talaria?", a: "Op specs concurrerend en bouwkwaliteit hoog. Aftermarket is kleiner, maar onderdelen leverbaar via EWaves. Vooral interessant als prijs/kwaliteit voor jou zwaarder weegt dan badge-prestige." },
  { q: "Welke e-crosser kan op kenteken?", a: "L1e-uitvoeringen (45 km/u): Sur-Ron Light Bee Z, Talaria Sting/XXX L1e, 79Bike Falcon Pro L1e. L3e (motor): bepaalde Sur-Ron Ultra Bee HP uitvoeringen. EWaves regelt registratie." },
  { q: "Wat is de gemiddelde levensduur van een e-crosser accu?", a: "Bij normaal gebruik tussen 500 en 1.000 volledige laadcycli — vergelijkbaar met 30.000–60.000 km. Vermijd langdurig op 100% laten staan en lage temperaturen om de levensduur te verlengen." },
];

export const Route = createFileRoute("/vergelijken/")({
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
  { slug: "talaria-vs-sur-ron", title: "Talaria vs Sur-Ron", desc: "De twee grootste namen in het mid-segment vergeleken op koppel, accu, gewicht en geschiktheid." },
  { slug: "talaria-vs-79bike", title: "Talaria vs 79Bike", desc: "Talaria's premium vs 79Bike's prijs/kwaliteit — wie wint per categorie?" },
  { slug: "talaria-vs-e-ride-pro", title: "Talaria vs E-Ride Pro", desc: "Mid-range allrounder tegenover Europees race-DNA." },
  { slug: "sur-ron-vs-79bike", title: "Sur-Ron vs 79Bike", desc: "De gevestigde naam tegen de uitdager. Aftermarket, specs en wederverkoopwaarde." },
  { slug: "sur-ron-vs-e-ride-pro", title: "Sur-Ron vs E-Ride Pro", desc: "Light Bee en Ultra Bee tegen E-Ride Pro 2.0, 3.0 en SR." },
  { slug: "79bike-vs-e-ride-pro", title: "79Bike vs E-Ride Pro", desc: "Twee outsiders in een door Sur-Ron gedomineerde markt." },
];

const RANKING = [
  { tier: "Beste instap (< €5.500)", winner: "Sur-Ron Light Bee X", reason: "Bewezen techniek, grootste aftermarket, lichtgewicht en speels. 79Bike Falcon is een sterk alternatief voor wie meer specs zoekt." },
  { tier: "Beste prijs/kwaliteit", winner: "79Bike Falcon Pro", reason: "10 kW, 72V/35Ah LG-accu en L1e mogelijk — voor honderden euro's minder dan vergelijkbare merken." },
  { tier: "Beste gevorderden", winner: "Talaria Sting MX5", reason: "Doorontwikkeld platform, 40Ah accu, sterker uit lage snelheden dan Sur-Ron Ultra Bee in dezelfde prijsklasse." },
  { tier: "Beste high-end offroad", winner: "E-Ride Pro SR", reason: "25 kW piekvermogen op 70 kg. Voelt als een 250cc benzine-crosser. Voor ervaren rijders die maximaal vermogen willen." },
  { tier: "Beste op kenteken (L1e)", winner: "Sur-Ron Light Bee Z / Talaria Sting L1e", reason: "Beide breed leverbaar, beproefde homologatie, gemakkelijk te verzekeren via standaard bromfietsverzekering." },
  { tier: "Beste op kenteken (L3e — openbare weg motor)", winner: "Sur-Ron Ultra Bee HP 2025", reason: "L3e-uitvoering met motorfiets-rijbewijs, snelheden tot 110+ km/u." },
];

function Page() {
  return (
    <Layout>
      <PageHeader
        eyebrow="Koopgids 2026"
        title="Beste elektrische crosser 2026 — onze ranglijst."
        description="Wij verkopen, rijden en repareren elke e-crosser in dit overzicht. Geen affiliate-onzin: dit is wat onze werkplaats en showroom dagelijks zien."
      />

      <section className="py-12 lg:py-16 bg-background border-b border-border">
        <div className="mx-auto max-w-4xl px-6 lg:px-10 prose prose-invert max-w-none text-foreground/80 leading-relaxed">
          <p>
            De Nederlandse e-crosser markt is in 2026 volwassen geworden. Waar je vijf jaar geleden vrijwel alleen Sur-Ron Light Bee zag, kun je nu kiezen uit tientallen modellen verdeeld over Sur-Ron, Talaria, 79Bike, E-Ride Pro en kleinere merken. Tegelijk is de keuze daardoor moeilijker geworden: de specs lijken op papier sterk op elkaar, de prijsverschillen zijn klein, en marketingclaims geven geen eerlijk beeld van het daadwerkelijke rijgedrag.
          </p>
          <p>
            Onderstaande ranglijst is gebaseerd op wat we in onze showroom in Heemstede dagelijks zien. We hebben elke bike zelf gereden, weten waar de zwakke punten zitten en kennen de retourcijfers per model. Dit is geen affiliate-content — het is ons advies aan iemand die binnen wil lopen en vraagt: <em>"welke moet ik kopen?"</em>
          </p>
        </div>
      </section>

      <section className="py-16 bg-surface border-b border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <h2 className="font-display text-3xl lg:text-4xl font-semibold mb-10">De winnaars per categorie</h2>
          <div className="grid gap-4">
            {RANKING.map((r) => (
              <div key={r.tier} className="rounded-2xl border border-border bg-background p-6">
                <div className="text-xs uppercase tracking-[0.25em] text-brand mb-2">{r.tier}</div>
                <h3 className="font-display text-xl font-semibold">{r.winner}</h3>
                <p className="mt-2 text-foreground/70 text-sm leading-relaxed">{r.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-background border-b border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <h2 className="font-display text-3xl lg:text-4xl font-semibold mb-10">Directe vergelijkingen</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMPARES.map((c) => (
              <Link key={c.slug} to="/vergelijken/$slug" params={{ slug: c.slug } as never} href={`/vergelijken/${c.slug}`} className="group rounded-2xl border border-border bg-surface p-6 hover:border-brand/50 transition">
                <h3 className="font-display text-lg font-semibold group-hover:text-brand transition">{c.title}</h3>
                <p className="mt-2 text-sm text-foreground/60 leading-relaxed">{c.desc}</p>
                <div className="mt-4 inline-flex items-center gap-2 text-sm text-brand font-semibold">
                  Vergelijk <ArrowRight className="size-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-surface">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <h2 className="font-display text-3xl font-semibold mb-8">Veelgestelde vragen</h2>
          <div className="divide-y divide-border border-y border-border">
            {FAQS.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                  <span className="font-semibold text-foreground/90">{f.q}</span>
                  <span className="text-brand text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-foreground/70 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
