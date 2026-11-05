import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { TrustStrip } from "@/components/site/TrustStrip";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { Placeholder } from "@/components/site/Placeholder";
import { ProductCard } from "@/components/site/ProductCard";
import { brands, categories, fetchDbProducts, useDbProducts } from "@/lib/products";
import { images, brandImage } from "@/lib/images";
import instapImg from "@/assets/instap-falcon.png.asset.json";
import gevorderdImg from "@/assets/gevorderd-cover.png.asset.json";
import highendImg from "@/assets/highend-cover.png.asset.json";
import heroVarg from "@/assets/hero-varg.png.asset.json";
import heroBgBike from "@/assets/hero-bg-bike.png.asset.json";
import { storageImg, storageSrcSet } from "@/lib/images";
import talariaStingVideo from "@/assets/talaria-sting.mp4.asset.json";
import talariaKomodoVideo from "@/assets/talaria-komodo.mp4.asset.json";
import altisSigmaVideo from "@/assets/altis-sigma.mp4.asset.json";
import werkplaats1Video from "@/assets/werkplaats-1.mp4.asset.json";
import werkplaats2Video from "@/assets/werkplaats-2.mp4.asset.json";
import altisSigmaSrtVideo from "@/assets/altis-sigma-srt.mp4.asset.json";
import { useState } from "react";
import { useSiteContent } from "@/lib/site-content";
import * as Icons from "lucide-react";
import { ArrowRight, Wrench, Shield, Truck, MapPin } from "lucide-react";

function Icon({ name, className }: { name: string; className?: string }) {
  const C = (Icons as any)[name] ?? Icons.Star;
  return <C className={className} />;
}


const SITE_URL = "https://ewaves.nl";
const HOME_FAQS = [
  { q: "Wat is een e-crosser?", a: "Een e-crosser is een elektrische crossmotor aangedreven door een accu en elektromotor. E-crossers bieden direct vermogen, vrijwel geen onderhoud en emissievrij offroad rijplezier." },
  { q: "Wat kost een elektrische crossmotor?", a: "Een nieuwe e-crosser kost gemiddeld tussen € 2.500 en € 12.000, afhankelijk van merk, vermogen (kW), accucapaciteit en homologatie. Bij EWaves vind je modellen in elk segment, van instap tot high-end." },
  { q: "Welke e-crosser is het beste?", a: "De beste e-crosser hangt af van je rijstijl en doel. Voor recreatief rijden zijn Sur-Ron Light Bee en Talaria Sting populair; voor sportief gebruik adviseren wij Sur-Ron Ultra Bee of Talaria XXX. EWaves geeft persoonlijk advies op basis van jouw situatie." },
  { q: "Wat is het verschil tussen Talaria en Sur-Ron?", a: "Sur-Ron is de bekendste e-crosser en bekend om zijn balans tussen vermogen en bedienbaarheid. Talaria biedt vergelijkbare prestaties met meer koppel en grotere accu, en is iets zwaarder. Beide merken worden door EWaves geleverd met garantie." },
  { q: "Heb je een rijbewijs nodig voor een e-crosser?", a: "Voor openbare weg is een typegoedkeuring (L1e of L3e) en bijpassend rijbewijs (AM of A) plus kentekenplaat verplicht. Niet-gehomologeerde e-crossers mogen uitsluitend op privéterrein of crosscircuit gebruikt worden." },
  { q: "Hoe snel gaat een elektrische crossmotor?", a: "De topsnelheid varieert van circa 45 km/u (gehomologeerde L1e-modellen) tot 110+ km/u voor high-end e-crossers zoals de Sur-Ron Ultra Bee of Talaria XXX." },
  { q: "Hoe ver kun je rijden met een e-crosser?", a: "Het bereik ligt tussen 40 en 120 km per acculading, afhankelijk van model, accugrootte, rijstijl en terrein. Een grotere accu of reserve-accu verlengt de actieradius." },
  { q: "Wat zijn de voordelen van elektrisch crossen?", a: "Elektrisch crossen biedt direct koppel, een stil geluidsniveau, minimaal onderhoud (geen olie, geen versnellingsbak), geen uitstoot en lagere gebruikskosten dan een benzine-crossmotor." },
];

export const Route = createFileRoute("/")({
  loader: async () => ({ products: await fetchDbProducts(["e-crosser", "occasion"]) }),
  head: () => {
    const TITLE = "Elektrische crossmotor kopen — Sur-Ron, Talaria, 79Bike | EWaves";
    const DESC = "Elektrische crossmotor kopen bij EWaves — Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Ventus. Met kenteken (L1e/L3e), eigen werkplaats in Heemstede, garantie en snelle bezorging in NL, BE en DE.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: SITE_URL },
        { property: "og:type", content: "website" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESC },
      ],
      links: [{ rel: "canonical", href: SITE_URL }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "FAQPage",
                mainEntity: HOME_FAQS.map(({ q, a }) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                ],
              },
              {
                "@type": "ItemList",
                name: "Elektrische crossmotor merken bij EWaves",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Sur-Ron", url: `${SITE_URL}/sur-ron` },
                  { "@type": "ListItem", position: 2, name: "Talaria", url: `${SITE_URL}/talaria` },
                  { "@type": "ListItem", position: 3, name: "E-Ride Pro", url: `${SITE_URL}/e-ride-pro` },
                  { "@type": "ListItem", position: 4, name: "79Bike", url: `${SITE_URL}/79bike` },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: Home,
});

function Home() {
  const dbProducts = useDbProducts(["e-crosser", "occasion"], Route.useLoaderData()?.products);
  const products = dbProducts ?? [];
  const loading = dbProducts === null;
  const featuredProducts = products.filter((p) => p.isFeatured);
  // Fallback: if no products are marked as featured, show the first 3 visible products
  const showcase = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 3);

  return (
    <Layout>
      <Hero />
      <DealerStrip />
      <FalconProSpotlight />
      <ServiceSection />
      <CategoriesSection products={products} loading={loading} />
      {showcase.length > 0 && <FeaturedSection products={showcase} />}
      <ReviewsSection />
      <HomeFAQ />

      <ShopSection />
      <IntroSection />
      <AboutSection />
      <ContactCTA />
    </Layout>
  );
}

function FalconProSpotlight() {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-surface via-background to-surface border-b border-border relative overflow-hidden">
      <div className="absolute -top-40 -right-40 size-[500px] rounded-full bg-brand/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 size-[400px] rounded-full bg-brand/10 blur-3xl pointer-events-none" />
      <div className="mx-auto max-w-6xl px-6 lg:px-10 relative">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand">Bestseller 2026 · EWaves keuze</p>
            <h2 className="mt-4 font-display text-4xl lg:text-6xl font-semibold leading-[1.05] text-balance">
              79Bike Falcon Pro — <span className="text-brand text-glow-brand">de e-crosser die alles wint op prijs/kwaliteit.</span>
            </h2>
            <p className="mt-6 text-lg text-foreground/75 leading-relaxed max-w-xl">
              10 kW motor, 72V/35Ah LG-accu, Fast ACE vering en L1e uitvoering met kenteken. Rijgevoel tussen Sur-Ron Ultra Bee en Talaria Sting — voor honderden euro's minder. Direct uit voorraad in onze showroom.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-3 max-w-lg">
              {[
                "72V · 35Ah LG-accu",
                "10 kW piek · 95 km/u top",
                "L1e met kenteken",
                "Fast ACE vering",
                "Uit voorraad leverbaar",
                "Garantie via eigen werkplaats",
              ].map((b) => (
                <div key={b} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="text-brand">✓</span> {b}
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/e-crossers/79bike-falcon-pro" className="inline-flex items-center gap-2 h-14 px-8 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
                Bekijk de Falcon Pro →
              </a>
              <a href="/79bike" className="inline-flex items-center gap-2 h-14 px-8 rounded-full border border-border bg-surface/40 backdrop-blur hover:bg-surface/80 transition font-medium">
                Alle 79Bike modellen
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-xs text-foreground/60">
              <a href="/blog/79bike-falcon-pro-review-2026" className="hover:text-brand">→ Review 2026</a>
              <a href="/blog/79bike-falcon-pro-vs-sur-ron-light-bee" className="hover:text-brand">→ Vs Sur-Ron Light Bee</a>
              <a href="/blog/79bike-falcon-pro-kopen-nederland" className="hover:text-brand">→ Kopen in Nederland</a>
              <a href="/blog/79bike-falcon-pro-tuning-upgrades" className="hover:text-brand">→ Tuning & upgrades</a>
            </div>
          </div>
          <div className="rounded-3xl border border-brand/30 bg-background/60 backdrop-blur p-8 lg:p-10">
            <p className="text-xs uppercase tracking-[0.2em] text-foreground/50">Specificaties</p>
            <dl className="mt-4 divide-y divide-border">
              {[
                ["Motor", "10 kW piek (mid-drive PMSM)"],
                ["Accu", "72V · 35Ah LG-cellen"],
                ["Bereik", "70 – 120 km"],
                ["Topsnelheid", "95 km/u (offroad) · 45 km/u (L1e)"],
                ["Vering", "Fast ACE USD-voorvork · progressief achter"],
                ["Remmen", "Hydraulisch (4-zuiger voor)"],
                ["Homologatie", "L1e — kenteken mogelijk"],
                ["Garantie", "12 mnd · afhandeling door EWaves"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-3 text-sm">
                  <dt className="text-foreground/60">{k}</dt>
                  <dd className="font-medium text-foreground/90 text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function IntroSection() {
  return (
    <section className="py-16 lg:py-20 bg-background border-b border-border">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">EWaves — E-Crosser dealer Nederland</p>
        <h2 className="font-display text-3xl lg:text-4xl font-semibold leading-tight text-balance mb-6">
          Elektrisch crossen met kenteken — legaal de weg op met je Sur-Ron of Talaria e-crosser.
        </h2>
        <div className="space-y-4 text-foreground/70 leading-relaxed">
          <p>
            EWaves is dé E-Crosser dealer van Nederland, gespecialiseerd in Sur-Ron, Talaria,
            E-Ride Pro en 79Bike. Bij ons draait alles om elektrisch crossen op het hoogste niveau,
            mét kenteken voor gebruik op de openbare weg. Een moderne e-crosser levert direct
            koppel, vrijwel geen onderhoud en stille kracht — en is met L1e- of L3e-typegoedkeuring
            volledig legaal te rijden in Nederland. Van Sur-Ron Light Bee voor beginners tot
            Talaria Sting, E-Ride Pro SR en 79Bike Falcon Pro voor ervaren rijders: als E-Crosser
            dealer leveren wij elke serieuze elektrische crossmotor uit voorraad.
          </p>
          <p>
            Als gespecialiseerde Sur-Ron en Talaria dealer in Nederland kennen wij elk model van
            binnen en buiten. Elke e-crosser wordt door onze eigen monteurs in Heemstede
            gecontroleerd, voorzien van Europese garantie en waar gewenst voorzien van L1e- of
            L3e-kenteken voor gebruik op de openbare weg. Onze werkplaats regelt onderhoud,
            reparatie en tuning voor Sur-Ron, Talaria, E-Ride Pro en 79Bike — zodat jij zonder
            zorgen kan blijven rijden, of je nu woont in Amsterdam, Rotterdam, Utrecht of elders
            in Nederland.
          </p>
          <p>
            Sur-Ron is wereldwijd hét referentiemerk onder e-crossers en bekend om de befaamde
            Light Bee en Ultra Bee. Talaria heeft zich in Nederland snel ontwikkeld tot favoriet
            dankzij modellen als de Sting en XXX, met meer koppel en grotere accu. E-Ride Pro en
            79Bike completeren ons assortiment met scherp geprijsde, krachtige alternatieven.
            Als onafhankelijke E-Crosser dealer adviseren wij eerlijk welk merk en model past bij
            jouw rijstijl, ervaring en budget.
          </p>
          <p>
            Twijfel je tussen Sur-Ron en Talaria, of tussen modellen binnen één merk? Bekijk onze{" "}
            <a href="/vergelijken" className="text-brand hover:underline font-semibold">
              vergelijkingsgids
            </a>{" "}
            of lees onze{" "}
            <a href="/blog" className="text-brand hover:underline font-semibold">
              blog over elektrisch crossen in Nederland
            </a>{" "}
            voor uitgebreide reviews, wetgeving rondom kenteken en rijbewijs, en onderhoudstips
            van onze EWaves-monteurs.
          </p>
        </div>
      </div>
    </section>
  );
}


function Hero() {
  const { hero, usps } = useSiteContent();
  return (
    <section className="relative min-h-[78vh] lg:min-h-[92vh] flex items-end overflow-hidden bg-background">
      <img
        src={storageImg(heroBgBike.url, 1024)}
        srcSet={storageSrcSet(heroBgBike.url)}
        sizes="100vw"
        width={1080}
        height={1080}
        alt=""
        aria-hidden="true"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 size-full object-cover object-center opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/70 to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 grid-bg opacity-20 mask-fade-b" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[40rem] w-[40rem] rounded-full blur-[160px] opacity-25 bg-brand" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[32rem] w-[32rem] rounded-full blur-[140px] opacity-20 bg-brand" />


      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 pb-14 pt-24 lg:pb-24 lg:pt-40 w-full">

        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 backdrop-blur px-3 py-1 text-xs uppercase tracking-[0.2em] text-foreground/70 mb-8 animate-fade-up">
          <span className="size-1.5 rounded-full bg-brand animate-pulse-glow" />
          {hero.eyebrow}
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-semibold leading-[0.95] tracking-tight text-balance max-w-5xl animate-fade-up">
          {hero.title_main}{" "}
          <span className="text-brand text-glow-brand">{hero.title_accent}</span>.
        </h1>

        <p className="mt-6 text-sm uppercase tracking-[0.25em] text-brand/90 animate-fade-up">
          Elektrische crossmotor kopen · Sur-Ron · Talaria · 79Bike · E-Ride Pro
        </p>

        <p className="mt-6 max-w-2xl text-lg text-foreground/70 leading-relaxed animate-fade-up">{hero.subtitle}</p>

        <div className="mt-10 flex flex-wrap gap-4 animate-fade-up">
          <a href={hero.primary_cta_to} className="group inline-flex items-center gap-2 h-14 px-8 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
            {hero.primary_cta_label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a href={hero.secondary_cta_to} className="inline-flex items-center gap-2 h-14 px-8 rounded-full border border-border bg-surface/40 backdrop-blur hover:bg-surface/80 transition font-medium">
            {hero.secondary_cta_label}
          </a>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl text-sm">
          {usps.map((u) => (
            <div key={u.label} className="flex items-center gap-3 rounded-2xl border border-border bg-surface/40 backdrop-blur px-4 py-3">
              <Icon name={u.icon} className="size-4 text-brand shrink-0" />
              <span className="text-foreground/80">{u.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 max-w-4xl">
          <TrustStrip variant="compact" />
        </div>
      </div>
    </section>
  );
}

function BrandsSection() {
  return (
    <section className="py-20 lg:py-28 border-y border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">
              Merken
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold">
              De merken die wij verkopen.
            </h2>
            <p className="mt-3 text-sm text-foreground/60 max-w-md">
              Allemaal zelf gereden en gecontroleerd. Geleverd met garantie en
              service uit onze eigen werkplaats.
            </p>
          </div>
          <Link
            to="/e-crossers"
            className="text-sm text-foreground/70 hover:text-brand transition"
          >
            Bekijk alle modellen →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-px bg-border rounded-2xl overflow-hidden">
          {brands.map((b) => {
            const hubMap: Record<string, string> = {
              "Sur-Ron": "/sur-ron",
              "Talaria": "/talaria",
              "E-Ride Pro": "/e-ride-pro",
              "79Bike": "/79bike",
              "Apexx": "/apexx",
            };
            const hubHref = hubMap[b.name];
            const className =
              "bg-background hover:bg-surface transition-colors p-6 flex items-center justify-center min-h-[100px] group";
            const label = (
              <span className="font-display text-lg font-semibold text-foreground/80 group-hover:text-brand transition">
                {b.name}
              </span>
            );
            if (hubHref) {
              return (
                <a key={b.name} href={hubHref} className={className} aria-label={`Bekijk ${b.name} e-crossers`}>
                  {label}
                </a>
              );
            }
            return (
              <a
                key={b.name}
                href="/e-crossers"
                rel="nofollow"
                className={className}
                aria-label={`Bekijk ${b.name} e-crossers`}
              >
                {label}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CategoriesSection({ products, loading }: { products: import("@/lib/products").Product[]; loading?: boolean }) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  return (
    <section className="py-24 lg:py-32 bg-surface">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
            Categorieën
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Het juiste model voor elk niveau.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {categories.map((c, idx) => {
            const inCat = products.filter((p) => p.category === c.id);
            const count = inCat.length;
            const fromPrice = inCat.length ? Math.min(...inCat.map((p) => p.price)) : 0;
            const catImg = [instapImg.url, gevorderdImg.url, highendImg.url][idx];
            const isContain = idx === 0 || idx === 1 || idx === 2;
            return (
              <Link
                key={c.id}
                to="/e-crossers"
                hash={c.id}
                className="group rounded-3xl border border-border bg-background overflow-hidden hover:border-brand/50 transition-all"
                aria-label={`Bekijk ${c.label} e-crossers`}
              >
                <Placeholder aspect="aspect-[4/3]" src={catImg} alt={`${c.label} e-crosser categorie`} imageClassName={isContain ? "object-contain p-4" : "object-cover"} />
                <div className="p-7">
                  <div className="text-xs uppercase tracking-[0.2em] text-foreground/50">
                    {c.power}
                  </div>
                  <h3 className="font-display text-2xl font-semibold mt-2 group-hover:text-brand transition">
                    {c.label}
                  </h3>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-foreground/60">
                      {loading
                        ? "Laden…"
                        : count > 0
                          ? `${count} ${count === 1 ? "model" : "modellen"} · vanaf ${fmt(fromPrice)}`
                          : "Op aanvraag"}
                    </span>
                    <span className="text-brand font-semibold">Bekijk →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}

function DealerStrip() {
  const brands = ["Sur-Ron", "Talaria", "E-Ride Pro", "79Bike", "Altis", "Ventus", "Stark", "Apexx"];
  const payments = ["iDEAL", "Klarna", "Creditcard", "Overboeking"];
  return (
    <section className="py-10 border-y border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-6">
        <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
          <p className="text-xs uppercase tracking-[0.3em] text-brand whitespace-nowrap">
            DE MERKEN DIE WIJ VERKOPEN
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {brands.map((b) => (
              <span key={b} className="font-display text-lg font-semibold text-foreground/70 hover:text-brand transition">
                {b}
              </span>
            ))}
          </div>
        </div>
        <div className="pt-6 border-t border-border flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
          <p className="text-xs uppercase tracking-[0.3em] text-brand whitespace-nowrap">
            ALLE BETAALMETHODES
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {payments.map((p) => (
              <span
                key={p}
                className={`px-3 py-1.5 rounded-md border text-sm font-semibold ${
                  p === "Klarna"
                    ? "bg-[#FFA8CD]/15 border-[#FFA8CD]/40 text-[#FFA8CD]"
                    : "bg-surface border-border text-foreground/80"
                }`}
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeFAQ() {
  return (
    <section className="py-24 lg:py-32 bg-surface border-y border-border">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">Veelgestelde vragen</p>
        <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance mb-10">
          Antwoord op de vragen die elke nieuwe rijder heeft.
        </h2>
        <div className="divide-y divide-border rounded-3xl border border-border bg-background overflow-hidden">
          {HOME_FAQS.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 hover:bg-surface/60 transition">
                <span className="font-medium text-foreground/90">{q}</span>
                <span className="size-6 grid place-items-center rounded-full border border-border text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="px-6 pb-6 -mt-1 text-foreground/70 leading-relaxed text-sm">{a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}


function FeaturedSection({ products }: { products: import("@/lib/products").Product[] }) {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              Uitgelicht
            </p>
            <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
              Populair in de showroom.
            </h2>
          </div>
          <Link
            to="/e-crossers"
            className="text-sm text-foreground/70 hover:text-brand transition"
          >
            Alle e-crossers →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ShopSection() {
  const items = [
    {
      to: "/onderdelen" as const,
      title: "Onderdelen",
      desc: "Originele onderdelen voor alle merken die wij voeren.",
      img: images.onderdelen,
    },
    {
      to: "/tuning" as const,
      title: "Tuning",
      desc: "Aftermarket upgrades van topmerken: vermogen, vering, bereik en looks.",
      img: images.accessoires,
    },
    {
      to: "/occasions" as const,
      title: "Occasions",
      desc: "Inruil-, demo- en testmodellen tegen aantrekkelijke prijzen.",
      img: images.occasions,
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-surface border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">Shop</p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Onderdelen, tuning en occasions.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {items.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className="group rounded-3xl border border-border bg-background p-8 hover:border-brand/50 transition-all flex flex-col"
            >
              <Placeholder aspect="aspect-[4/3]" src={i.img} alt={`${i.title} voor e-crossers bij EWaves`} className="mb-6" />
              <h3 className="font-display text-2xl font-semibold group-hover:text-brand transition">
                {i.title}
              </h3>
              <p className="mt-2 text-foreground/60 text-sm flex-1">{i.desc}</p>
              <div className="mt-4 text-sm text-brand font-semibold">Bekijk →</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceSection() {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <WerkplaatsVideo />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              Werkplaats
            </p>
            <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
              Onderhoud en reparatie in eigen werkplaats.
            </h2>
            <p className="mt-6 text-foreground/70 leading-relaxed max-w-lg">
              Elke nieuwe e-crosser wordt geleverd met garantie. Voor onderhoud,
              reparatie en tuning kun je terecht in onze werkplaats — kennis van
              de modellen die we zelf verkopen.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3 max-w-lg">
              {["Onderhoud", "Reparatie", "Tuning", "Garantie"].map((s) => (
                <li
                  key={s}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-4 text-sm"
                >
                  <span className="size-1.5 rounded-full bg-brand" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section className="py-24 lg:py-32 bg-surface border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
            Over EWaves
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Gespecialiseerd in elektrische crossmotoren.
          </h2>
          <p className="mt-6 text-foreground/70 leading-relaxed max-w-lg">
            EWaves richt zich volledig op elektrische offroad motoren met kenteken die gewoon legaal de openbare weg op mogen. Vanuit onze showroom en werkplaats in Heemstede helpen we rijders bij het vinden van een model dat past bij hun rijstijl en gebruik. Of je nu door de stad rijdt, binnendoorwegen pakt of af en toe een onverhard pad meeneemt, wij denken graag met je mee.
          </p>
          <Link
            to="/over-ons"
            className="mt-8 inline-flex items-center gap-2 text-brand font-semibold hover:gap-3 transition-all"
          >
            Lees ons verhaal <ArrowRight className="size-4" />
          </Link>
        </div>
        <AboutVideo />
      </div>
    </section>
  );
}

function WerkplaatsVideo() {
  const playlist = [werkplaats1Video.url, werkplaats2Video.url];
  const [idx, setIdx] = useState(0);
  return (
    <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-black">
      <video
        key={idx}
        src={playlist[idx]}
        autoPlay
        muted
        playsInline
        onEnded={() => setIdx((idx + 1) % playlist.length)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

function AboutVideo() {
  const playlist = [talariaStingVideo.url, talariaKomodoVideo.url, altisSigmaVideo.url, altisSigmaSrtVideo.url];
  const [idx, setIdx] = useState(0);
  return (
    <div className="aspect-[5/4] overflow-hidden rounded-2xl border border-border bg-black">
      <video
        key={idx}
        src={playlist[idx]}
        autoPlay
        muted
        playsInline
        onEnded={() => setIdx((idx + 1) % playlist.length)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}


function ContactCTA() {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-5xl px-6 lg:px-10 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-brand mb-5">
          Bezoek op afspraak
        </p>
        <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
          Eerst zelf zien? Kom langs.
        </h2>
        <p className="mt-6 text-foreground/70 max-w-2xl mx-auto leading-relaxed">
          Bij serieuze interesse is een proefrit mogelijk. Bestellingen kun je
          ook in de showroom ophalen. Bezoek gaat op afspraak.
        </p>
        <div className="mt-10 flex flex-wrap gap-3 justify-center">
          <Link
            to="/contact"
            className="inline-flex items-center h-14 px-8 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
          >
            Plan afspraak
          </Link>
          <a
            href="whatsapp://send?phone=31613793079"
            className="inline-flex items-center h-14 px-8 rounded-full border border-border hover:border-brand transition font-medium"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
