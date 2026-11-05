import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PartProductCard } from "@/components/site/PartProductCard";
import { fetchPartCategoryBySlug, usePartCategoryBySlug, brandFromSlug, PART_BRANDS } from "@/lib/parts";
import { SignedImg } from "@/components/SignedImg";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/onderdelen/$slug")({
  validateSearch: (search: Record<string, unknown>): { merk?: string } =>
    typeof search.merk === "string" ? { merk: search.merk } : {},
  loaderDeps: ({ search }) => ({ merk: search.merk }),
  loader: async ({ params, deps }) => {
    const brand = brandFromSlug(deps.merk)?.id ?? null;
    const full = await fetchPartCategoryBySlug(params.slug, brand);
    if (!full.category) throw notFound();
    const cat = full.category;
    const prodList = full.products.slice(0, 50).map((p) => ({ slug: p.slug, name: p.name }));
    return { cat, prodList, full };
  },

  head: ({ params, loaderData }) => {
    const url = `https://ewaves.nl/onderdelen/${params.slug}`;
    const cat = loaderData?.cat;
    const list = loaderData?.prodList ?? [];
    const catTitle = cat?.title ?? params.slug;
    const TITLE = cat?.seo_title || `${catTitle} — onderdelen voor e-crossers | EWaves`;
    const DESC = cat?.meta_description || cat?.short_description || `Bekijk alle beschikbare ${catTitle.toLowerCase()} voor Sur-Ron, Talaria, 79Bike en E-Ride Pro. Snelle levering vanuit onze werkplaats in Heemstede.`;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
        ...(cat?.og_image ? [{ property: "og:image", content: cat.og_image }, { name: "twitter:image", content: cat.og_image }] : []),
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
                { "@type": "ListItem", position: 2, name: "Onderdelen", item: "https://ewaves.nl/onderdelen" },
                { "@type": "ListItem", position: 3, name: catTitle, item: url },
              ],
            },
            {
              "@type": "CollectionPage",
              name: catTitle,
              url,
              description: DESC,
            },
            ...(list.length > 0 ? [{
              "@type": "ItemList",
              name: `${catTitle} bij EWaves`,
              numberOfItems: list.length,
              itemListElement: list.map((p: any, i: number) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `https://ewaves.nl/onderdeel/${p.slug}`,
                name: p.name,
              })),
            }] : []),

          ],
        }),
      }],
    };
  },
  component: PartCategoryPage,
  errorComponent: ({ error }) => <Layout><div role="alert" className="py-32 text-center">{error instanceof Error ? error.message : "Er ging iets mis"}</div></Layout>,
  notFoundComponent: () => (
    <Layout>
      <div className="py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-3">Categorie niet gevonden</h1>
        <Link to="/onderdelen" search={{}} className="text-brand">← Terug naar onderdelen</Link>
      </div>
    </Layout>
  ),
});


function PartCategoryPage() {
  const { slug } = Route.useParams();
  const { merk } = Route.useSearch();
  const brand = brandFromSlug(merk);
  const data = usePartCategoryBySlug(slug, brand?.id ?? null, Route.useLoaderData()?.full);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");

  if (data === null) {
    return <Layout><div className="py-32 text-center text-foreground/60">Laden…</div></Layout>;
  }
  if (!data.category) {
    return (
      <Layout>
        <div className="py-32 text-center">
          <h1 className="font-display text-3xl font-semibold mb-3">Categorie niet gevonden</h1>
          <Link to="/onderdelen" search={{ merk }} className="text-brand">← Terug naar onderdelen</Link>
        </div>
      </Layout>
    );
  }

  const cat = data.category;
  let products = data.products.filter((p) =>
    !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.brand ?? "").toLowerCase().includes(query.toLowerCase())
  );
  if (sort === "price-asc") products = [...products].sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") products = [...products].sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "name") products = [...products].sort((a, b) => a.name.localeCompare(b.name));

  function order(p: typeof products[number]) {
    navigate({ to: "/onderdeel/$slug", params: { slug: p.slug } });
  }

  return (
    <Layout>
      {cat.banner_url ? (
        <section className="relative h-64 md:h-80 overflow-hidden border-b border-border">
          <SignedImg src={cat.banner_url} alt={cat.title} sizes="100vw" width={1600} height={600} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          <div className="relative h-full mx-auto max-w-7xl px-6 lg:px-10 flex flex-col justify-end pb-8">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">
              <Link to="/onderdelen" search={{ merk }} className="hover:underline">Onderdelen</Link> · {cat.title}
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold">{cat.title}</h1>
            {cat.short_description && <p className="mt-3 text-foreground/70 max-w-2xl">{cat.short_description}</p>}
          </div>
        </section>
      ) : (
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              <Link to="/onderdelen" search={{ merk }} className="hover:underline">Onderdelen</Link> · {cat.title}
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold">{cat.title}</h1>
            {cat.short_description && <p className="mt-4 text-foreground/70 max-w-2xl">{cat.short_description}</p>}
          </div>
        </section>
      )}

      <section className="py-12 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-[0.25em] text-foreground/50 mr-2">Merk</span>
            {PART_BRANDS.map((b) => {
              const active = brand?.slug === b.slug;
              return (
                <Link
                  key={b.slug}
                  to="/onderdelen/$slug"
                  params={{ slug }}
                  search={{ merk: active ? undefined : b.slug }}
                  className={`rounded-full px-5 py-2 text-sm font-semibold border transition-colors ${
                    active
                      ? "bg-brand text-brand-foreground border-brand"
                      : "border-border text-foreground/70 hover:border-brand/60 hover:text-foreground"
                  }`}
                >
                  {b.label}
                </Link>
              );
            })}
          </div>
          {data.products.length > 0 && (
            <div className="mb-8 flex flex-col md:flex-row md:items-center gap-3">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek in deze categorie…"
                className="md:max-w-xs"
              />
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="md:w-52"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Standaard</SelectItem>
                  <SelectItem value="price-asc">Prijs: laag → hoog</SelectItem>
                  <SelectItem value="price-desc">Prijs: hoog → laag</SelectItem>
                  <SelectItem value="name">Naam A-Z</SelectItem>
                </SelectContent>
              </Select>
              <div className="md:ml-auto text-sm text-foreground/60">
                {products.length} {products.length === 1 ? "product" : "producten"}
              </div>
            </div>
          )}

          {products.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              {data.products.length === 0
                ? <>Nog geen producten in deze categorie. <Link to="/contact" className="text-brand">Neem contact op</Link>.</>
                : "Geen producten gevonden voor deze zoekopdracht."}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((p) => <PartProductCard key={p.id} product={p} onOrder={order} />)}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
