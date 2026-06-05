import { createFileRoute } from "@tanstack/react-router";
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
  // Toon uitverkochte modellen als illustratief occasion-aanbod (placeholder)
  const all = useDbProducts() ?? [];
  const items = all.filter((p) => p.product_type === "occasion" || p.status === "sold-out").slice(0, 12);

  return (
    <Layout>
      <PageHeader
        eyebrow="Occasions"
        title="Inruil, demo en testmodellen."
        description="Direct beschikbaar en gecontroleerd. Voor meer informatie of extra foto's neem contact op met onze klantenservice."
      />
      <section className="py-16 lg:py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
