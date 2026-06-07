import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { brands, categories, useDbProducts } from "@/lib/products";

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
