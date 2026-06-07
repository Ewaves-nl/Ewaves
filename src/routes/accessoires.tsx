import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { useDbProducts } from "@/lib/products";

export const Route = createFileRoute("/accessoires")({
  head: () => {
    const url = "https://ewaves.nl/accessoires";
    const TITLE = "Accessoires e-crosser — helmen, beschermers & upgrades | EWaves";
    const DESC = "Helmen, crosskleding, beschermers, opladers en performance upgrades voor jouw elektrische crossmotor. Geselecteerd door specialisten van EWaves.";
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
            { "@type": "ListItem", position: 2, name: "Accessoires", item: url },
          ],
        }),
      }],
    };
  },
  component: Accessoires,
});

function Accessoires() {
  const items = useDbProducts("accessoire");
  return (
    <Layout>
      <PageHeader
        eyebrow="Accessoires"
        title="Alles om je rit compleet te maken."
        description="Van helm tot oplader. Wij voeren accessoires die wij zelf gebruiken en aanbevelen."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {items === null ? (
            <div className="text-center py-20 text-foreground/60">Accessoires laden…</div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              Geen accessoires gevonden.{" "}
              <Link to="/contact" className="text-brand">Neem contact op</Link>.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
