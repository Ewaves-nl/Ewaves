import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { brands, categories, products } from "@/lib/products";

type Search = { cat?: "instap" | "gevorderd" | "high-end"; brand?: string };

export const Route = createFileRoute("/e-crossers")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    cat: (["instap", "gevorderd", "high-end"] as const).find((c) => c === s.cat),
    brand: typeof s.brand === "string" ? s.brand : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Alle e-crossers — EWaves" },
      {
        name: "description",
        content:
          "Bekijk alle nieuwe e-crossers van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis, Ventus en Stark. Direct uit voorraad, met garantie.",
      },
    ],
  }),
  component: ECrossers,
});

function ECrossers() {
  const search = Route.useSearch();
  const [cat, setCat] = useState<Search["cat"]>(search.cat);
  const [brand, setBrand] = useState<string | undefined>(search.brand);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (brand && p.brand !== brand) return false;
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [cat, brand, query]);

  return (
    <Layout>
      <PageHeader
        eyebrow="E-Crossers"
        title="Alle nieuwste modellen."
        description="Van lichte instapmodellen tot high-end machines. Direct uit voorraad of op aanvraag — bij twijfel adviseren wij je graag."
      />

      <section className="py-12 lg:py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Filters */}
          <div className="rounded-2xl border border-border bg-surface p-5 mb-10 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek een model..."
              className="bg-background border border-border rounded-full px-5 h-11 text-sm focus:border-brand outline-none w-full lg:w-72"
            />
            <div className="flex flex-wrap gap-2">
              <Pill active={!cat} onClick={() => setCat(undefined)}>Alle</Pill>
              {categories.map((c) => (
                <Pill key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.label}
                </Pill>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill active={!brand} onClick={() => setBrand(undefined)}>
                Alle merken
              </Pill>
              {brands.map((b) => (
                <Pill
                  key={b.name}
                  active={brand === b.name}
                  onClick={() => setBrand(b.name)}
                >
                  {b.name}
                </Pill>
              ))}
            </div>
          </div>

          <p className="text-sm text-foreground/50 mb-6">{filtered.length} resultaten</p>

          {filtered.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              Geen modellen gevonden.{" "}
              <button onClick={() => { setCat(undefined); setBrand(undefined); setQuery(""); }} className="text-brand">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}

          <div className="mt-16 rounded-3xl border border-border bg-surface p-8 lg:p-12 text-center">
            <h3 className="font-display text-2xl lg:text-3xl font-semibold">
              Twijfel je tussen modellen?
            </h3>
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
