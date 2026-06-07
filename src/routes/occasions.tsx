import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { useDbProducts } from "@/lib/products";

export const Route = createFileRoute("/occasions")({
  head: () => ({
    meta: [
      { title: "Occasions — EWaves" },
      {
        name: "description",
        content:
          "Occasions uit inruil, demo en testmodellen. Direct beschikbaar en gecontroleerd. Voor meer informatie of foto's neem contact op met onze klantenservice.",
      },
    ],
  }),
  component: Occasions,
});

function Occasions() {
  const all = useDbProducts();
  const items = (all ?? []).filter((p: any) => p.is_occasion === true).slice(0, 12);

  return (
    <Layout>
      <PageHeader
        eyebrow="Occasions"
        title="Inruil, demo en testmodellen."
        description="Direct beschikbaar en gecontroleerd. Voor meer informatie of extra foto's neem contact op met onze klantenservice."
      />
      <section className="py-16 lg:py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {all === null ? (
            <div className="text-center py-20 text-foreground/60">Aanbod laden…</div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-border bg-surface p-10 lg:p-14 text-center max-w-2xl mx-auto">
              <h2 className="font-display text-2xl lg:text-3xl font-semibold">
                Op dit moment geen occasions beschikbaar.
              </h2>
              <p className="mt-3 text-foreground/60">
                Op zoek naar een specifiek model uit inruil of demo? Laat het ons weten — wij denken graag mee.
              </p>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
              >
                Neem contact op
              </Link>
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

