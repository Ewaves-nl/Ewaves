import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { PartModelCard } from "@/components/site/PartModelCard";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MessageCircle, Search, X } from "lucide-react";
import { fetchPartCategoryBySlug, usePartCategoryBySlug, brandFromSlug, PART_BRANDS } from "@/lib/parts";
import { SignedImg } from "@/components/SignedImg";
import { FULL_WIDTHS } from "@/lib/images";
import { useSiteContent } from "@/lib/site-content";
import { PART_CATEGORY_TEXTS } from "@/content/part-category-texts";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { formatPrice } from "@/lib/products";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
            // FAQPage only where the page shows the same questions (src/content/part-category-texts.ts).
            ...(PART_CATEGORY_TEXTS[params.slug]?.faqs.length ? [{
              "@type": "FAQPage",
              mainEntity: PART_CATEGORY_TEXTS[params.slug]!.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            }] : []),
          ],
        }),
      }],
    };
  },
  component: PartCategoryPage,
  errorComponent: ({ error }) => <EcMessagePage eyebrow="Onderdelen" title="Er ging iets mis." accent="mis" alert text="Deze pagina kon niet geladen worden. Probeer het opnieuw of neem contact met ons op." actions={<Link to="/onderdelen" search={{}} className="ec-action"><span>← Terug naar onderdelen</span></Link>} />,
  notFoundComponent: () => (
    <EcMessagePage eyebrow="Onderdelen" title="Categorie niet gevonden" accent="niet gevonden" actions={<Link to="/onderdelen" search={{}} className="ec-action"><span>← Terug naar onderdelen</span></Link>} />
  ),
});


function PartCategoryPage() {
  const { slug } = Route.useParams();
  const { merk } = Route.useSearch();
  const brand = brandFromSlug(merk);
  const data = usePartCategoryBySlug(slug, brand?.id ?? null, Route.useLoaderData()?.full);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");
  const content = useSiteContent();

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

  const label = `${products.length} ${products.length === 1 ? "onderdeel" : "onderdelen"}`;
  const text = PART_CATEGORY_TEXTS[slug];
  const tableRows = [...data.products].sort((a, b) => Number(a.price) - Number(b.price));
  const wa = `https://wa.me/${content.company.whatsapp}`;

  return (
    <Layout>
      <div className="ewaves-theme ec-overview parts-overview">
        <section className={`ec-hero${cat.banner_url ? " parts-cat-hero" : ""}`}>
          {cat.banner_url && (
            <div className="parts-cat-banner">
              <SignedImg src={cat.banner_url} alt={`${cat.title} – onderdelen voor elektrische crossmotoren bij EWaves`} sizes="100vw" widths={FULL_WIDTHS} width={1600} height={600} priority className="h-full w-full object-cover" />
            </div>
          )}
          <div className="ec-container relative">
            <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Onderdelen", to: "/onderdelen" }, { label: cat.title }]} className="ec-page-crumbs" />
            <p className="ec-eyebrow">Onderdelen · {brand ? brand.label : "79Bike · Altis"}</p>
            <h1>{cat.title}</h1>
            {cat.short_description && <p className="ec-hero-intro">{cat.short_description}</p>}
          </div>
        </section>

        <div className="ec-filter-bar">
          <div className="ec-container ec-filter-inner">
            <div className="ec-chip-row" role="group" aria-label="Filter op merk">
              <Link to="/onderdelen/$slug" params={{ slug }} search={{}} className={`ec-chip inline-flex items-center${!brand ? " is-active" : ""}`} aria-current={!brand ? "true" : undefined}><span>Alle merken</span></Link>
              {PART_BRANDS.map((b) => {
                const active = brand?.slug === b.slug;
                return (
                  <Link key={b.slug} to="/onderdelen/$slug" params={{ slug }} search={{ merk: active ? undefined : b.slug }} className={`ec-chip inline-flex items-center${active ? " is-active" : ""}`} aria-current={active ? "true" : undefined}>
                    <span>{b.label}</span>
                  </Link>
                );
              })}
            </div>
            <p className="ec-result-count" aria-live="polite"><strong>{products.length}</strong> onderdelen</p>
          </div>
        </div>

        <div className="ec-container">
          {data.products.length > 0 && (
            <div className="ec-tools">
              <div className="ec-search-row">
                <div className="ec-search"><Search aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek in deze categorie…" aria-label="Zoek in deze categorie" /></div>
                <span className="ec-mobile-count" aria-live="polite">{label}</span>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="parts-sort" aria-label="Sorteren"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Standaard</SelectItem>
                    <SelectItem value="price-asc">Prijs: laag → hoog</SelectItem>
                    <SelectItem value="price-desc">Prijs: hoog → laag</SelectItem>
                    <SelectItem value="name">Naam A-Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {products.length === 0 ? (
            <section className="ec-empty occasion-empty parts-empty">
              <h2>{data.products.length === 0 ? "Nog geen onderdelen in deze categorie" : "Geen onderdelen gevonden"}</h2>
              <p>{data.products.length === 0 ? "Neem contact op, dan zoeken we het juiste onderdeel voor je." : "Geen producten gevonden voor deze zoekopdracht."}</p>
              {query && <Button variant="ghost" className="ec-reset mb-4" onClick={() => setQuery("")}><X aria-hidden="true" />Wis zoekopdracht</Button>}
              <div className="parts-actions">
                <Button asChild className="ec-action"><Link to="/contact"><span>Vraag onderdeel aan <ArrowUpRight aria-hidden="true" /></span></Link></Button>
              </div>
            </section>
          ) : (
            <section className="ec-category" aria-labelledby="parts-cat-offer">
              <div className="ec-category-heading"><div><h2 id="parts-cat-offer">{brand ? `${brand.label} ${cat.title.toLowerCase()}` : cat.title}</h2><p>{brand ? brand.tagline : "79Bike · Altis"}</p></div><span>{label}</span></div>
              <div className="ec-model-grid parts-grid">{products.map((p, i) => <PartModelCard key={p.id} product={p} eager={i === 0} />)}</div>
            </section>
          )}

          {text && (
            <section className="ec-category parts-cat-text" aria-labelledby="parts-cat-text">
              <div className="ec-category-heading"><div><h2 id="parts-cat-text">{text.heading}</h2><p>Uitleg</p></div></div>
              <div className="ec-copy">
                {text.paragraphs.map((t) => <p key={t}>{t}</p>)}
              </div>
              {tableRows.length > 0 && (
                <div className="ec-table-wrap mt-8">
                  <table className="ec-table">
                    <thead><tr><th>Onderdeel</th><th>Geschikt voor</th><th>Prijs incl. btw</th></tr></thead>
                    <tbody>
                      {tableRows.map((p) => (
                        <tr key={p.id}>
                          <td><Link to="/onderdeel/$slug" params={{ slug: p.slug }} className="underline">{p.name}</Link></td>
                          <td>{(p.compatible_models ?? []).join(", ") || p.brand}</td>
                          <td className="is-price">{formatPrice(Number(p.price))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <h3 className="mt-10 mb-4 text-[20px]">Veelgestelde vragen over {cat.title.toLowerCase()}</h3>
              <DetailFaq faqs={text.faqs} />
            </section>
          )}

          <section className="ec-help">
            <div><p className="ec-eyebrow">Bestellen · Heemstede</p><h2 className="mt-3">Onderdeel niet gevonden?</h2><p>We kunnen vrijwel elk onderdeel bestellen en monteren het ook in onze eigen werkplaats. Laat ons weten wat je zoekt.</p></div>
            <div className="ec-help-actions">
              <Button asChild className="ec-action"><Link to="/contact"><span>Vraag onderdeel aan <ArrowUpRight aria-hidden="true" /></span></Link></Button>
              <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
              <Link to="/onderdelen" className="ec-compare">Alle onderdelen bekijken</Link>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
