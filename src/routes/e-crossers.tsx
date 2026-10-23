import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { brands, categories, useDbProducts } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";

type Search = { cat?: "instap" | "gevorderd" | "high-end"; brand?: string };

const SITE_URL = "https://ewaves.nl";
const ECROSSERS_FAQS = [
  { q: "Wat is een elektrische crossmotor?", a: "Een elektrische crossmotor (e-crosser) is een offroad motorfiets met elektromotor en accu in plaats van een verbrandingsmotor. Hij is geschikt voor crosscircuits, bospaden en — indien gehomologeerd — de openbare weg." },
  { q: "Welke merken e-crossers verkoopt EWaves?", a: "EWaves levert Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis, Ventus en Stark. Alle modellen worden vóór levering volledig gecontroleerd in onze werkplaats in Heemstede." },
  { q: "Wat is de beste e-crosser voor beginners?", a: "Voor beginners adviseren wij modellen uit het instapsegment zoals de Sur-Ron Light Bee, Talaria Sting of 79Bike Falcon. Lichter gewicht, bedienbaar vermogen en betaalbaar in onderhoud." },
  { q: "Wat is de beste e-crosser voor gevorderden?", a: "Gevorderden kiezen meestal Sur-Ron Ultra Bee, Talaria XXX of Altis Sigma — meer vermogen (12–23 kW), grotere accu en sportievere geometrie." },
  { q: "Is een e-crosser geschikt voor kinderen?", a: "Ja, er zijn jeugdmodellen met instelbaar vermogen (kindstand). EWaves adviseert altijd onder begeleiding van een volwassene en met de juiste beschermende kleding." },
  { q: "Hoeveel onderhoud heeft een elektrische crossmotor?", a: "Veel minder dan een benzine-crossmotor: geen olie verversen, geen versnellingsbak, geen luchtfilter. Periodieke controle op remmen, banden, ketting en accu volstaat meestal." },
  { q: "Kan ik een e-crosser proefrijden bij EWaves?", a: "Ja, op afspraak in Heemstede. Bij serieuze interesse kun je verschillende modellen testen vóór aankoop." },
  { q: "Levert EWaves ook in België en Duitsland?", a: "Ja, EWaves bezorgt persoonlijk in Nederland, België en Duitsland. Bestellingen worden in overleg ingepland." },
  { q: "Krijg ik garantie op een nieuwe e-crosser?", a: "Ja, alle nieuw verkochte e-crossers worden geleverd met fabrieksgarantie en garantieafhandeling via onze eigen werkplaats." },
  { q: "Kan ik mijn huidige motor inruilen bij EWaves?", a: "Inruil is bespreekbaar. Stuur foto's en kilometerstand via WhatsApp of contactformulier voor een vrijblijvende taxatie." },
];

export const Route = createFileRoute("/e-crossers")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    cat: (["instap", "gevorderd", "high-end"] as const).find((c) => c === s.cat),
    brand: typeof s.brand === "string" ? s.brand : undefined,
  }),
  loader: async () => {
    const { data } = await supabase
      .from("products")
      .select("slug,name,brand,price")
      .eq("is_visible", true)
      .order("is_featured", { ascending: false })
      .order("price", { ascending: true })
      .limit(30);
    return { productList: data ?? [] };
  },
  head: ({ loaderData, matches }) => {
    // This route is also the parent of /e-crossers/$slug: only emit listing
    // metadata (canonical, CollectionPage) when the listing itself is the leaf.
    if (matches[matches.length - 1]?.routeId !== "/e-crossers") return {};
    const list = loaderData?.productList ?? [];
    const url = `${SITE_URL}/e-crossers`;
    const TITLE = "E-crossers kopen — Sur-Ron, Talaria & E-Ride Pro | EWaves";
    const DESC = "Nieuwe elektrische crossmotoren van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Stark. Uit voorraad, met garantie en eigen werkplaats.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: "E-crossers",
                url,
                description: DESC,
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  { "@type": "ListItem", position: 2, name: "E-crossers", item: url },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: ECROSSERS_FAQS.map(({ q, a }) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              },
              {
                "@type": "ItemList",
                name: "E-crossers bij EWaves",
                numberOfItems: list.length,
                itemListElement: list.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `${SITE_URL}/e-crossers/${p.slug}`,
                  name: p.name,
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: ECrossers,
});

function ECrossers() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (pathname !== "/e-crossers") {
    return <Outlet />;
  }

  return <ECrossersOverview />;
}

function ECrossersOverview() {
  const search = Route.useSearch();
  const [cat, setCat] = useState<Search["cat"]>(search.cat);
  const [brand, setBrand] = useState<string | undefined>(search.brand);
  const [query, setQuery] = useState("");
  const dbProducts = useDbProducts();
  const products = dbProducts ?? [];

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (brand && p.brand !== brand) return false;
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [cat, brand, query, products]);

  const resetAll = () => {
    setCat(undefined);
    setBrand(undefined);
    setQuery("");
  };
  const hasFilters = !!cat || !!brand || !!query;

  return (
    <Layout>
      <PageHeader
        eyebrow="E-Crossers"
        title="Alle modellen op één plek."
        description="Filter op categorie of merk en vind direct het juiste model. Alles uit voorraad of op aanvraag, geleverd met garantie en eigen service."
      />

      <section className="py-12 lg:py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* FILTERS — boven de search bar, simpel en overzichtelijk */}
          <div className="space-y-4 mb-6">
            <FilterRow label="Categorie">
              <Pill active={!cat} onClick={() => setCat(undefined)}>Alle</Pill>
              {categories.map((c) => (
                <Pill key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.label}
                </Pill>
              ))}
            </FilterRow>
            <FilterRow label="Merk">
              <Pill active={!brand} onClick={() => setBrand(undefined)}>Alle</Pill>
              {brands.map((b) => (
                <Pill
                  key={b.name}
                  active={brand === b.name}
                  onClick={() => setBrand(b.name)}
                >
                  {b.name}
                </Pill>
              ))}
            </FilterRow>
          </div>

          {/* SEARCH BAR */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-10">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek een model..."
              aria-label="Zoek een model"
              className="bg-surface border border-border rounded-full px-5 h-12 text-sm focus:border-brand outline-none w-full sm:max-w-sm"
            />
            <div className="flex items-center gap-4 text-sm text-foreground/60">
              {products.length > 0 && <span>{filtered.length} resultaten</span>}
              {hasFilters && (
                <button
                  onClick={resetAll}
                  className="text-brand hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {dbProducts === null ? (
            <div className="text-center py-20 text-foreground/60">Modellen laden…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              {products.length === 0 ? (
                <>
                  Onze modellen worden binnenkort online gezet.{" "}
                  <Link to="/contact" className="text-brand">Neem contact op</Link> voor actuele beschikbaarheid.
                </>
              ) : (
                <>
                  Geen modellen gevonden.{" "}
                  <button onClick={resetAll} className="text-brand">Reset filters</button>
                </>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}

          <div className="mt-16 rounded-3xl border border-border bg-surface p-8 lg:p-12 text-center">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold">
              Twijfel je tussen modellen?
            </h2>
            <p className="mt-3 text-foreground/60 max-w-xl mx-auto">
              Wij hebben elk model uitgebreid getest. Vraag advies via WhatsApp, mail
              of telefoon — wij helpen je graag verder.
            </p>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Persoonlijk advies
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 sm:w-24 shrink-0">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-4 rounded-full text-xs font-medium border transition ${
        active
          ? "bg-brand text-brand-foreground border-brand"
          : "border-border bg-background hover:border-brand/50"
      }`}
    >
      {children}
    </button>
  );
}
