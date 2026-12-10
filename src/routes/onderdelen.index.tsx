import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowUpRight, MessageCircle, PackageCheck, Search, Truck, Wrench, X, Zap } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { PartModelCard } from "@/components/site/PartModelCard";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/lib/site-content";
import { fetchActivePartCategories, fetchAllPartProducts, useActivePartCategories, useAllPartProducts, partMatchesQuery, PART_BRANDS, brandFromSlug } from "@/lib/parts";

type PartsSearch = { merk?: string; cat?: string; q?: string };

export const Route = createFileRoute("/onderdelen/")({
  validateSearch: (s: Record<string, unknown>): PartsSearch => ({
    merk: typeof s.merk === "string" ? s.merk : undefined,
    cat: typeof s.cat === "string" ? s.cat : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  loaderDeps: ({ search }) => ({ merk: search.merk }),
  loader: async ({ deps }) => {
    const brand = brandFromSlug(deps.merk)?.id ?? null;
    const [cats, parts] = await Promise.all([fetchActivePartCategories(brand), fetchAllPartProducts(brand)]);
    return { cats, parts };
  },
  head: () => {
    const url = "https://ewaves.nl/onderdelen";
    const TITLE = "Onderdelen e-crossers — 79Bike & Altis Sigma | EWaves";
    const DESC = "Originele onderdelen voor 79Bike Falcon Pro/GT en Altis Sigma: accu's, remmen, banden en verlichting. Bestel online of laat monteren in Heemstede.";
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
                { "@type": "ListItem", position: 2, name: "Onderdelen", item: url },
              ],
            },
          ],
        }),
      }],
    };
  },
  component: Onderdelen,
  errorComponent: ({ error }) => <EcMessagePage eyebrow="Onderdelen" title="Er ging iets mis." accent="mis" alert text="Deze pagina kon niet geladen worden. Probeer het opnieuw of neem contact met ons op." />,
  notFoundComponent: () => <EcMessagePage eyebrow="Onderdelen" title="Niet gevonden" accent="gevonden" />,
});

function Onderdelen() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const content = useSiteContent();
  const brand = brandFromSlug(search.merk);
  const initial = Route.useLoaderData();
  const allCats = useActivePartCategories(brand?.id ?? null, initial?.cats);
  const cats = allCats?.filter((c) => c.productCount > 0) ?? null;
  const all = useAllPartProducts(brand?.id ?? null, initial?.parts);
  const activeCat = cats?.find((c) => c.slug === search.cat);
  const filtered = useMemo(() => (all ?? []).filter((p) => (!activeCat || p.part_category_id === activeCat.id) && partMatchesQuery(p, search.q ?? "")), [all, activeCat, search.q]);
  const update = (patch: Partial<PartsSearch>) => void navigate({ search: { ...search, ...patch }, replace: true });
  const reset = () => void navigate({ search: {}, replace: true });
  const hasFilters = !!search.merk || !!search.cat || !!search.q;
  const wa = `https://wa.me/${content.company.whatsapp}`;
  const label = `${filtered.length} ${filtered.length === 1 ? "onderdeel" : "onderdelen"}`;

  return <Layout><div className="ewaves-theme ec-overview parts-overview">
    <section className="ec-hero"><div className="ec-container relative">
      <p className="ec-eyebrow">Onderdelen · origineel</p>
      <h1><span>Onderdelen</span> voor elektrische crossmotoren</h1>
      <p className="ec-hero-intro">Originele onderdelen voor Sur-Ron, Talaria, E-Ride Pro, 79Bike en meer — ook voor montage in onze eigen werkplaats in Heemstede.</p>
      <div className="ec-usps">
        <span><PackageCheck aria-hidden="true" />Originele onderdelen</span>
        <span><Zap aria-hidden="true" />Snel geleverd</span>
        <span><Wrench aria-hidden="true" />Montage in eigen werkplaats</span>
        <span><Truck aria-hidden="true" />Bezorging NL / BE / DE</span>
      </div>
    </div></section>
    <div className="ec-filter-bar"><div className="ec-container ec-filter-inner">
      <div className="ec-chip-row" role="group" aria-label="Filter op categorie">
        <FilterChip active={!activeCat} onClick={() => update({ cat: undefined })}>Alle</FilterChip>
        {(cats ?? []).map((c) => <FilterChip key={c.id} active={activeCat?.id === c.id} onClick={() => update({ cat: c.slug })}>{c.title}</FilterChip>)}
      </div>
      <p className="ec-result-count" aria-live="polite"><strong>{filtered.length}</strong> onderdelen</p>
    </div></div>
    <div className="ec-container">
      <div className="ec-tools">
        <div className="ec-brands"><span className="ec-tool-label">Past op</span><div className="ec-chip-row" role="group" aria-label="Filter op merk">
          <FilterChip active={!brand} onClick={() => update({ merk: undefined, cat: undefined })}>Alle merken</FilterChip>
          {PART_BRANDS.map((b) => <FilterChip key={b.slug} active={brand?.slug === b.slug} onClick={() => update({ merk: b.slug, cat: undefined })}>{b.label}</FilterChip>)}
        </div></div>
        <div className="ec-search-row">
          <div className="ec-search"><Search aria-hidden="true" /><input type="search" value={search.q ?? ""} onChange={(e) => update({ q: e.target.value || undefined })} placeholder="Zoek op naam, artikelnummer…" aria-label="Zoek een onderdeel" /></div>
          <span className="ec-mobile-count" aria-live="polite">{label}</span>
          {hasFilters && <Button variant="ghost" className="ec-reset" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        </div>
      </div>
      {all === null ? <div className="ec-empty" role="status">Onderdelen laden…</div> : filtered.length === 0 ? <section className="ec-empty occasion-empty parts-empty">
        <h2>Geen onderdelen gevonden</h2>
        <p>Er zijn geen onderdelen die passen bij deze filters. Wij leveren vrijwel elk onderdeel — vraag het ons gerust.</p>
        {hasFilters && <Button variant="ghost" className="ec-reset mb-4" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        <div className="parts-actions">
          <Button asChild className="ec-action"><Link to="/contact"><span>Vraag onderdeel aan <ArrowUpRight aria-hidden="true" /></span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
        </div>
      </section> : <section className="ec-category" aria-labelledby="parts-offer">
        <div className="ec-category-heading"><div><h2 id="parts-offer">{activeCat ? activeCat.title : brand ? `${brand.label} onderdelen` : "Het onderdelenaanbod"}</h2><p>{brand ? brand.tagline : "79Bike · Altis"}</p></div><span>{label}</span></div>
        <div className="ec-model-grid parts-grid">{filtered.map((p, i) => <PartModelCard key={p.id} product={p} eager={i === 0} />)}</div>
      </section>}
      <section className="ec-help">
        <div><p className="ec-eyebrow">Bestellen · Heemstede</p><h2 className="mt-3">Onderdeel niet gevonden?</h2><p>We kunnen vrijwel elk onderdeel bestellen en monteren het ook in onze eigen werkplaats. Laat ons weten wat je zoekt.</p></div>
        <div className="ec-help-actions">
          <Button asChild className="ec-action"><Link to="/contact"><span>Vraag onderdeel aan <ArrowUpRight aria-hidden="true" /></span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
          <Link to="/werkplaats" className="ec-compare">Plan montage in de werkplaats</Link>
        </div>
      </section>
    </div>
  </div></Layout>;
}

function FilterChip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return <Button variant="outline" className={`ec-chip${active ? " is-active" : ""}`} aria-pressed={!!active} onClick={onClick}><span>{children}</span></Button>;
}
