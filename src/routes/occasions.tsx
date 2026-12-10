import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Layout } from "@/components/site/Layout";
import { OccasionModelCard } from "@/components/site/OccasionModelCard";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight, ArrowUpRight, MessageCircle, Search, ShieldCheck, Truck, Wrench, X } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";
import { sortOccasions } from "@/lib/occasion-display";
import { brands, categories, fetchDbProducts, useDbProducts } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";

type OccasionSearch = { cat?: "instap" | "gevorderd" | "high-end"; brand?: string; q?: string };

export const Route = createFileRoute("/occasions")({
  validateSearch: (s: Record<string, unknown>): OccasionSearch => ({
    cat: categories.find((c) => c.id === s.cat)?.id,
    brand: typeof s.brand === "string" ? s.brand : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  loader: async () => {
    const { data } = await supabase
      .from("products")
      .select("slug,name,is_occasion")
      .eq("is_visible", true)
      .eq("is_occasion", true)
      .order("is_featured", { ascending: false })
      .order("price", { ascending: true })
      .limit(30);
    const products = await fetchDbProducts(["e-crosser", "occasion"]);
    return { occasionList: data ?? [], products };
  },
  head: ({ loaderData }) => {
    const url = "https://ewaves.nl/occasions";
    const TITLE = "Occasions: gebruikte elektrische crossmotoren | EWaves";
    const DESC = "Gecontroleerde occasions, inruil- en demomodellen van Sur-Ron, Talaria en meer, nagekeken in onze werkplaats in Heemstede. Bekijk de gebruikte e-crossers.";
    const list = loaderData?.occasionList ?? [];
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "CollectionPage", "@id": `${url}#collection`, url, name: TITLE, description: DESC, isPartOf: { "@id": "https://ewaves.nl/#website" } },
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
  const all = useDbProducts(["e-crosser", "occasion"], Route.useLoaderData()?.products);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const content = useSiteContent();
  const items = useMemo(() => sortOccasions((all ?? []).filter((p) => p.isOccasion)), [all]);
  const filtered = useMemo(() => items.filter((p) => (!search.cat || p.category === search.cat) && (!search.brand || p.brand === search.brand) && (!search.q || `${p.name} ${p.brand}`.toLowerCase().includes(search.q.toLowerCase()))), [items, search]);
  const update = (patch: Partial<OccasionSearch>) => void navigate({ search: { ...search, ...patch }, replace: true });
  const reset = () => void navigate({ search: {}, replace: true });
  const hasFilters = !!search.cat || !!search.brand || !!search.q;

  return <Layout><div className="ewaves-theme ec-overview occasion-overview">
    <section className="ec-hero"><div className="ec-container relative">
      <p className="ec-eyebrow">Occasions · gecontroleerd</p>
      <h1><span>Occasions</span> — gebruikte elektrische crossmotoren</h1>
      <p className="ec-hero-intro">Inruil-, demo- en testmodellen, gecontroleerd door onze eigen werkplaats in Heemstede. Ontdek jouw volgende elektrische crossmotor.</p>
      <div className="ec-usps">
        <span><Wrench aria-hidden="true" />Gecontroleerd door eigen werkplaats</span>
        <span><ShieldCheck aria-hidden="true" />Garantie mogelijk</span>
        <span><ArrowLeftRight aria-hidden="true" />Inruil mogelijk</span>
        <span><Truck aria-hidden="true" />Bezorging NL / BE / DE in overleg</span>
      </div>
    </div></section>
    <div className="ec-filter-bar"><div className="ec-container ec-filter-inner">
      <div className="ec-chip-row" role="group" aria-label="Filter op categorie">
        <FilterChip active={!search.cat} onClick={() => update({ cat: undefined })}>Alle</FilterChip>
        {categories.map((c) => <FilterChip key={c.id} active={search.cat === c.id} onClick={() => update({ cat: c.id })}>{c.id === "instap" ? "Instap" : c.id === "gevorderd" ? "Gevorderd" : "High-end"}</FilterChip>)}
      </div>
      <p className="ec-result-count" aria-live="polite"><strong>{filtered.length}</strong> occasions</p>
    </div></div>
    <div className="ec-container">
      <div className="ec-tools">
        <div className="ec-brands"><span className="ec-tool-label">Merk</span><div className="ec-chip-row" role="group" aria-label="Filter op merk">
          <FilterChip active={!search.brand} onClick={() => update({ brand: undefined })}>Alle merken</FilterChip>
          {brands.map((b) => <FilterChip key={b.name} active={search.brand === b.name} onClick={() => update({ brand: b.name })}>{b.name}</FilterChip>)}
        </div></div>
        <div className="ec-search-row">
          <div className="ec-search"><Search aria-hidden="true" /><input type="search" value={search.q ?? ""} onChange={(e) => update({ q: e.target.value || undefined })} placeholder="Zoek een occasion…" aria-label="Zoek een occasion" /></div>
          <span className="ec-mobile-count" aria-live="polite">{filtered.length} occasions</span>
          {hasFilters && <Button variant="ghost" className="ec-reset" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        </div>
      </div>
      {all === null ? <div className="ec-empty" role="status">Aanbod laden…</div> : filtered.length === 0 ? <section className="ec-empty occasion-empty">
        <h2>{items.length === 0 ? "Momenteel geen occasions beschikbaar" : "Geen occasions gevonden"}</h2>
        <p>{items.length === 0 ? "Op zoek naar een specifiek inruil- of demomodel? Laat ons weten wat je zoekt, dan denken we met je mee." : "Er zijn geen occasions die passen bij deze filters. Bekijk het volledige aanbod of neem contact op."}</p>
        {hasFilters && <Button variant="ghost" className="ec-reset mb-4" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        <div className="occasion-empty-actions">
          <Button asChild className="ec-action"><Link to="/e-crossers"><span>Bekijk nieuwe e-crossers <ArrowUpRight aria-hidden="true" /></span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><Link to="/contact"><span>Laat je op de hoogte houden</span></Link></Button>
        </div>
      </section> : <section className="ec-category" aria-labelledby="occasion-offer">
        <div className="ec-category-heading"><div><h2 id="occasion-offer">{search.cat ? `${search.cat === "gevorderd" ? "Gevorderde" : search.cat} occasions` : "Het occasionaanbod"}</h2><p>Inruil · demo · testmodellen</p></div><span>{filtered.length} occasions</span></div>
        <div className="ec-model-grid">{filtered.map((p, i) => <OccasionModelCard key={p.slug} product={p} eager={i === 0} />)}</div>
      </section>}
      <section className="ec-help">
        <div><p className="ec-eyebrow">Inruil · Heemstede</p><h2 className="mt-3">Wil je jouw e-crosser inruilen?</h2><p>Stuur ons het model, de kilometerstand en een paar duidelijke foto's. We bespreken graag de mogelijkheden voor jouw volgende e-crosser.</p></div>
        <div className="ec-help-actions">
          <Button asChild className="ec-action"><Link to="/contact"><span>Vraag een inruilvoorstel <ArrowUpRight aria-hidden="true" /></span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><a href={`https://wa.me/${content.company.whatsapp}`} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
        </div>
      </section>
    </div>
  </div></Layout>;
}

function FilterChip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return <Button variant="outline" className={`ec-chip${active ? " is-active" : ""}`} aria-pressed={!!active} onClick={onClick}><span>{children}</span></Button>;
}
