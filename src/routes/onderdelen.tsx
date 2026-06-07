import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { useDbProducts } from "@/lib/products";

export const Route = createFileRoute("/onderdelen")({
  head: () => ({
    meta: [
      { title: "Onderdelen — EWaves" },
      {
        name: "description",
        content:
          "Originele onderdelen voor elektrische crossmotoren van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en meer.",
      },
    ],
  }),
  component: Onderdelen,
});

function Onderdelen() {
  const items = useDbProducts("onderdeel");
  return (
    <Layout>
      <PageHeader
        eyebrow="Onderdelen"
        title="Originele onderdelen, direct leverbaar."
        description="Voor alle merken die wij voeren. Bestel online of vraag advies — wij helpen je het juiste onderdeel kiezen."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {items === null ? (
            <div className="text-center py-20 text-foreground/60">Onderdelen laden…</div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              Geen onderdelen gevonden.{" "}
              <Link to="/contact" className="text-brand">Neem contact op</Link> voor specifieke wensen.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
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
