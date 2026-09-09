import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { PartCategoryCard } from "@/components/site/PartCategoryCard";
import { PartProductCard } from "@/components/site/PartProductCard";
import { useActivePartCategories, useSearchPartProducts, PART_BRANDS, brandFromSlug } from "@/lib/parts";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/onderdelen/")({
  validateSearch: (search: Record<string, unknown>): { merk?: string } =>
    typeof search.merk === "string" ? { merk: search.merk } : {},
  head: () => {
    const url = "https://ewaves.nl/onderdelen";
    const TITLE = "Onderdelen e-crossers — 79Bike & Altis Sigma | EWaves";
    const DESC = "Kies eerst je merk: originele onderdelen voor 79Bike Falcon Pro/GT en Altis Sigma. Accu's, remmen, banden, verlichting, plaatwerk en performance upgrades.";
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
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://ewaves.nl" },
            { "@type": "ListItem", position: 2, name: "Onderdelen", item: url },
          ],
        }),
      }],
    };
  },
  component: Onderdelen,
});

function Onderdelen() {
  const { merk } = Route.useSearch();
  const navigate = useNavigate();
  const brand = brandFromSlug(merk);
  const cats = useActivePartCategories(brand?.id ?? null);
  const [query, setQuery] = useState("");
  const results = useSearchPartProducts(query, brand?.id ?? null);
  const searching = query.trim().length >= 2;

  function selectBrand(slug?: string) {
    navigate({ to: "/onderdelen", search: { merk: slug } });
  }

  return (
    <Layout>
      <PageHeader
        eyebrow="Onderdelen"
        title={brand ? `${brand.label} onderdelen — ${brand.tagline}` : "Kies eerst je merk."}
        description={
          brand
            ? brand.description
            : "Selecteer het merk van jouw e-crosser. Je ziet daarna alleen onderdelen die op jouw machine passen."
        }
      />

      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Merkkeuze */}
          <div className="mb-10 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-[0.25em] text-foreground/50 mr-2">Merk</span>
            {PART_BRANDS.map((b) => {
              const active = brand?.slug === b.slug;
              return (
                <button
                  key={b.slug}
                  onClick={() => selectBrand(active ? undefined : b.slug)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold border transition-colors ${
                    active
                      ? "bg-brand text-brand-foreground border-brand"
                      : "border-border text-foreground/70 hover:border-brand/60 hover:text-foreground"
                  }`}
                  aria-pressed={active}
                >
                  {b.label}
                </button>
              );
            })}
            {brand && (
              <button
                onClick={() => selectBrand(undefined)}
                className="text-xs text-foreground/50 hover:text-foreground underline underline-offset-4 ml-1"
              >
                Merk wissen
              </button>
            )}
          </div>

          {!brand ? (
            <div className="grid gap-5 md:grid-cols-2">
              {PART_BRANDS.map((b) => (
                <button
                  key={b.slug}
                  onClick={() => selectBrand(b.slug)}
                  className="group text-left rounded-3xl border border-border bg-surface p-8 hover:border-brand/50 transition-all"
                >
                  <p className="text-[10px] uppercase tracking-[0.3em] text-brand">{b.tagline}</p>
                  <h2 className="font-display text-3xl font-semibold mt-3 group-hover:text-brand transition-colors">
                    {b.label} onderdelen
                  </h2>
                  <p className="mt-3 text-sm text-foreground/60">{b.description}</p>
                  <span className="mt-6 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-brand">
                    Bekijk categorieën <ChevronRight className="size-3.5" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="relative max-w-xl mx-auto mb-12">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-foreground/40" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Zoek in alle ${brand.label} onderdelen…`}
                  className="pl-11 h-12 rounded-full"
                  aria-label={`Zoek in ${brand.label} onderdelen`}
                />
              </div>

              {searching ? (
                results === null ? (
                  <div className="text-center py-20 text-foreground/60">Zoeken…</div>
                ) : results.length === 0 ? (
                  <div className="text-center py-20 text-foreground/60">
                    Geen {brand.label} onderdelen gevonden voor “{query.trim()}”.{" "}
                    <Link to="/contact" className="text-brand">Vraag het ons</Link> — wij leveren meer dan op de site staat.
                  </div>
                ) : (
                  <>
                    <p className="mb-6 text-sm text-foreground/60">
                      {results.length} {results.length === 1 ? "resultaat" : "resultaten"} voor “{query.trim()}”
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {results.map((p) => <PartProductCard key={p.id} product={p} />)}
                    </div>
                  </>
                )
              ) : cats === null ? (
                <div className="text-center py-20 text-foreground/60">Categorieën laden…</div>
              ) : cats.length === 0 ? (
                <div className="text-center py-20 text-foreground/60">
                  Nog geen {brand.label} onderdelen online.{" "}
                  <Link to="/contact" className="text-brand">Neem contact op</Link>.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cats.map((c) => <PartCategoryCard key={c.id} category={c} brandSlug={brand.slug} />)}
                </div>
              )}
            </>
          )}

          <p className="mt-12 text-sm text-foreground/60 text-center">
            Specifiek onderdeel nodig? <Link to="/contact" className="text-brand">Neem contact op</Link>.
          </p>
        </div>
      </section>
    </Layout>
  );
}
