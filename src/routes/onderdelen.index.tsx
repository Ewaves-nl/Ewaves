import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { PartCategoryCard } from "@/components/site/PartCategoryCard";
import { PartProductCard } from "@/components/site/PartProductCard";
import { useActivePartCategories, useSearchPartProducts } from "@/lib/parts";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export const Route = createFileRoute("/onderdelen/")({
  head: () => {
    const url = "https://ewaves.nl/onderdelen";
    const TITLE = "Onderdelen e-crossers — Sur-Ron, Talaria, E-Ride Pro | EWaves";
    const DESC = "Alle onderdelen voor elektrische crossmotoren, per categorie: accu's, motoren, remmen, banden, verlichting en performance upgrades voor Sur-Ron, Talaria, E-Ride Pro, 79Bike en Altis.";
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
  const cats = useActivePartCategories();
  const [query, setQuery] = useState("");
  const results = useSearchPartProducts(query);
  const searching = query.trim().length >= 2;

  return (
    <Layout>
      <PageHeader
        eyebrow="Onderdelen"
        title="Originele onderdelen, per categorie."
        description="Zoek direct een onderdeel of kies een categorie en bestel direct het juiste onderdeel voor jouw e-crosser."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="relative max-w-xl mx-auto mb-12">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-foreground/40" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek alle onderdelen… (bijv. remblokken, band, controller)"
              className="pl-11 h-12 rounded-full"
              aria-label="Zoek in alle onderdelen"
            />
          </div>

          {searching ? (
            results === null ? (
              <div className="text-center py-20 text-foreground/60">Zoeken…</div>
            ) : results.length === 0 ? (
              <div className="text-center py-20 text-foreground/60">
                Geen onderdelen gevonden voor “{query.trim()}”.{" "}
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
              Nog geen categorieën beschikbaar.{" "}
              <Link to="/contact" className="text-brand">Neem contact op</Link>.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cats.map((c) => <PartCategoryCard key={c.id} category={c} />)}
            </div>
          )}
          <p className="mt-12 text-sm text-foreground/60 text-center">
            Specifiek onderdeel nodig? <Link to="/contact" className="text-brand">Neem contact op</Link>.
          </p>
        </div>
      </section>
    </Layout>
  );
}
