import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { PartCategoryCard } from "@/components/site/PartCategoryCard";
import { useActivePartCategories } from "@/lib/parts";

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
  return (
    <Layout>
      <PageHeader
        eyebrow="Onderdelen"
        title="Originele onderdelen, per categorie."
        description="Kies een categorie en bestel direct het juiste onderdeel voor jouw e-crosser."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {cats === null ? (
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
