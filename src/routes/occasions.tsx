import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { useDbProducts } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/occasions")({
  loader: async () => {
    const { data } = await supabase
      .from("products")
      .select("slug,name,is_occasion")
      .eq("is_visible", true)
      .eq("is_occasion", true)
      .order("is_featured", { ascending: false })
      .order("price", { ascending: true })
      .limit(30);
    return { occasionList: data ?? [] };
  },
  head: ({ loaderData }) => {
    const url = "https://ewaves.nl/occasions";
    const TITLE = "Occasions e-crossers — gebruikte elektrische crossmotoren | EWaves";
    const DESC = "Gecontroleerde occasions, inruil- en demomodellen van Sur-Ron, Talaria en meer. Elke gebruikte e-crosser bij EWaves is technisch nagekeken in onze werkplaats in Heemstede.";
    const list = loaderData?.occasionList ?? [];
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
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://ewaves.nl" },
                { "@type": "ListItem", position: 2, name: "Occasions", item: url },
              ],
            },
            ...(list.length > 0 ? [{
              "@type": "ItemList",
              name: "Occasions e-crossers bij EWaves",
              numberOfItems: list.length,
              itemListElement: list.map((p: any, i: number) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `https://ewaves.nl/e-crossers/${p.slug}`,
                name: p.name,
              })),
            }] : []),
          ],
        }),
      }],
    };
  },
  component: Occasions,
});


function Occasions() {
  const all = useDbProducts(["e-crosser", "occasion"]);
  const items = (all ?? []).filter((p) => p.isOccasion).slice(0, 12);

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

