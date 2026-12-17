import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Award, BatteryCharging, CircleDot, Disc, MessageCircle, Palette, Search, Truck, Users, Wrench, X, Zap, type LucideIcon } from "lucide-react";
import { FALCON_PRO_PHOTO } from "@/lib/images";
import { ResponsiveImg } from "@/components/site/ResponsiveImg";
import { Layout } from "@/components/site/Layout";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { TuningCalculator, type TuningPhotos } from "@/components/site/TuningCalculator";
import { TUNING_BIKES } from "@/content/tuning-data";
import { PartModelCard } from "@/components/site/PartModelCard";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/lib/site-content";
import { partMatchesQuery, type PartProduct } from "@/lib/parts";

type TuningSearch = { cat?: string; past?: string; merk?: string; q?: string };
const FITS = ["Sur-Ron", "Talaria", "79Bike", "E-Ride Pro", "Altis"];
/** Upgrade categories shown while the tuning shop is still empty. */
const COMING: { icon: LucideIcon; label: string }[] = [
  { icon: Zap, label: "Performance" },
  { icon: BatteryCharging, label: "Accu" },
  { icon: ArrowDownUp, label: "Vering" },
  { icon: CircleDot, label: "Wielen" },
  { icon: Disc, label: "Remmen" },
  { icon: Palette, label: "Styling" },
];

/** Width of the "coming soon" photo: half the container on desktop, full width below 1024px. */
const TUNING_HERO_SIZES = "(min-width:1680px) 740px, (min-width:1024px) 46vw, 92vw";

/** Photo of each bike in the tuning calculator, from its own product row. */
async function fetchTuningPhotos(): Promise<TuningPhotos> {
  const { data } = await supabase.from("products").select("slug, image_url, gallery").eq("is_visible", true)
    .in("slug", TUNING_BIKES.map((b) => b.slug));
  const photos: TuningPhotos = {};
  for (const row of data ?? []) {
    const photo = row.image_url || (Array.isArray(row.gallery) ? row.gallery[0] : undefined);
    if (typeof photo === "string" && photo) photos[row.slug] = photo;
  }
  return photos;
}

export const Route = createFileRoute("/tuning")({
  validateSearch: (s: Record<string, unknown>): TuningSearch => ({
    cat: typeof s.cat === "string" ? s.cat : undefined,
    past: typeof s.past === "string" ? s.past : undefined,
    merk: typeof s.merk === "string" ? s.merk : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  loader: async () => {
    const { data } = await supabase.from("products").select("*").eq("is_visible", true).eq("product_type", "accessoire")
      .order("is_bestseller", { ascending: false }).order("sort_order").order("name").limit(1000);
    return { products: (data ?? []) as any as PartProduct[], photos: await fetchTuningPhotos() };
  },
  head: () => {
    const url = "https://ewaves.nl/tuning";
    const TITLE = "Tuning & aftermarket upgrades voor e-crossers | EWaves";
    const DESC = "Aftermarket tuning van externe topmerken voor Sur-Ron, Talaria, 79Bike en E-Ride Pro: controllers, accu's, vering en wielen. Vraag advies in Heemstede.";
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
      scripts: [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", "@id": `${url}#webpage`, url, name: TITLE, description: DESC, isPartOf: { "@id": "https://ewaves.nl/#website" } },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://ewaves.nl" },
              { "@type": "ListItem", position: 2, name: "Tuning", item: url },
            ],
          },
        ],
      }) }],
    };
  },
  component: Tuning,
  errorComponent: ({ error }) => <EcMessagePage eyebrow="Tuning" title="Er ging iets mis" accent="mis" alert text="Deze pagina kon niet geladen worden. Probeer het opnieuw of neem contact met ons op." />,
  notFoundComponent: () => <EcMessagePage eyebrow="Tuning" title="Niet gevonden" accent="gevonden" />,
});

function useTuningProducts(initial?: PartProduct[]) {
  const [items, setItems] = useState<PartProduct[] | null>(initial ?? null);
  useEffect(() => {
    if (initial) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from("products").select("*").eq("is_visible", true).eq("product_type", "accessoire")
        .order("is_bestseller", { ascending: false }).order("sort_order").order("name").limit(1000);
      if (!cancelled) setItems((data ?? []) as any);
    })();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return items;
}

const fitsOn = (p: PartProduct, fit: string) => [p.name, ...(p.compatible_models ?? [])].some((v) => v?.toLowerCase().includes(fit.toLowerCase()));

function Tuning() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const content = useSiteContent();
  const all = useTuningProducts(Route.useLoaderData()?.products);
  const cats = useMemo(() => Array.from(new Set((all ?? []).map((p) => p.subcategory).filter(Boolean) as string[])).sort(), [all]);
  const makers = useMemo(() => Array.from(new Set((all ?? []).map((p) => p.brand).filter(Boolean))).sort(), [all]);
  const filtered = useMemo(() => (all ?? []).filter((p) =>
    (!search.cat || p.subcategory === search.cat) && (!search.merk || p.brand === search.merk) &&
    (!search.past || fitsOn(p, search.past)) && partMatchesQuery(p, search.q ?? "")), [all, search]);
  const update = (patch: Partial<TuningSearch>) => void navigate({ search: { ...search, ...patch }, replace: true });
  const reset = () => void navigate({ search: {}, replace: true });
  const hasFilters = !!(search.cat || search.past || search.merk || search.q);
  const wa = `https://wa.me/${content.company.whatsapp}`;
  const label = `${filtered.length} ${filtered.length === 1 ? "product" : "producten"}`;

  return <Layout><div className="ewaves-theme ec-overview parts-overview tuning-overview">
    <section className="ec-hero"><div className="ec-container relative">
      <h1>Tuning &amp; upgrades</h1>
      <p className="ec-hero-intro">Haal meer uit je e-crosser met aftermarket upgrades van topmerken, meer vermogen, betere vering, meer bereik en een eigen look. Desgewenst gemonteerd en afgesteld in onze werkplaats in Heemstede.</p>
      <div className="ec-usps">
        <span><Award aria-hidden="true" />Topmerken aftermarket</span>
        <span><Wrench aria-hidden="true" />Montage &amp; afstelling in eigen werkplaats</span>
        <span><Users aria-hidden="true" />Advies op maat</span>
        <span><Truck aria-hidden="true" />Bezorging NL / BE / DE</span>
      </div>
    </div></section>
    <div className="ec-container"><TuningCalculator wa={wa} photos={Route.useLoaderData()?.photos ?? {}} /></div>
    {all?.length !== 0 && <div className="ec-filter-bar"><div className="ec-container ec-filter-inner">
      <div className="ec-chip-row" role="group" aria-label="Filter op categorie">
        <FilterChip active={!search.cat} onClick={() => update({ cat: undefined })}>Alle</FilterChip>
        {cats.map((c) => <FilterChip key={c} active={search.cat === c} onClick={() => update({ cat: c })}>{c}</FilterChip>)}
      </div>
      <p className="ec-result-count" aria-live="polite"><strong>{filtered.length}</strong> producten</p>
    </div></div>}
    <div className="ec-container">
      {all?.length !== 0 && <div className="ec-tools">
        <div className="ec-brands"><span className="ec-tool-label">Past op</span><div className="ec-chip-row" role="group" aria-label="Filter op motor">
          <FilterChip active={!search.past} onClick={() => update({ past: undefined })}>Alle modellen</FilterChip>
          {FITS.map((f) => <FilterChip key={f} active={search.past === f} onClick={() => update({ past: f })}>{f}</FilterChip>)}
        </div></div>
        {makers.length > 1 && <div className="ec-brands"><span className="ec-tool-label">Merk</span><div className="ec-chip-row" role="group" aria-label="Filter op fabrikant">
          <FilterChip active={!search.merk} onClick={() => update({ merk: undefined })}>Alle merken</FilterChip>
          {makers.map((m) => <FilterChip key={m} active={search.merk === m} onClick={() => update({ merk: m })}>{m}</FilterChip>)}
        </div></div>}
        <div className="ec-search-row">
          <div className="ec-search"><Search aria-hidden="true" /><input type="search" value={search.q ?? ""} onChange={(e) => update({ q: e.target.value || undefined })} placeholder="Zoek een upgrade…" aria-label="Zoek een tuningproduct" /></div>
          <span className="ec-mobile-count" aria-live="polite">{label}</span>
          {hasFilters && <Button variant="ghost" className="ec-reset" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        </div>
      </div>}
      {all === null ? <div className="ec-empty" role="status">Producten laden…</div> : all.length === 0 ? <TuningComingSoon wa={wa} /> : filtered.length === 0 ? <section className="ec-empty parts-empty">
        <h2>Geen tuningproducten gevonden</h2>
        <p>{all.length === 0 ? "Onze tuningproducten komen binnenkort online. Zoek je nu al een specifieke upgrade? Vraag het ons, we bestellen vrijwel elk aftermarket onderdeel." : "Er zijn geen producten die passen bij deze filters. Vraag het ons gerust, we bestellen vrijwel elk aftermarket onderdeel."}</p>
        {hasFilters && <Button variant="ghost" className="ec-reset mb-4" onClick={reset}><X aria-hidden="true" />Reset filters</Button>}
        <div className="parts-actions">
          <Button asChild className="ec-action"><Link to="/contact"><span>Vraag een upgrade aan</span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
        </div>
      </section> : <section className="ec-category" aria-labelledby="tuning-offer">
        <div className="ec-category-heading"><div><h2 id="tuning-offer">{search.cat ?? "Alle upgrades"}</h2><p>Aftermarket, topmerken</p></div><span>{label}</span></div>
        <div className="ec-model-grid parts-grid">{filtered.map((p, i) => <PartModelCard key={p.id} product={p} eager={i === 0} />)}</div>
      </section>}
      <section className="ec-help">
        <div><h2>Op zoek naar een specifieke upgrade?</h2><p>We kunnen vrijwel elk aftermarket onderdeel bestellen bij externe merken, en monteren en afstellen het in onze eigen werkplaats.</p></div>
        <div className="ec-help-actions">
          <Button asChild className="ec-action"><Link to="/contact"><span>Vraag een upgrade aan</span></Link></Button>
          <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
          <Link to="/werkplaats" className="ec-compare">Plan montage in de werkplaats</Link>
        </div>
      </section>
      <p className="tuning-disclaimer">Sommige performance-upgrades zijn alleen bedoeld voor gebruik op privéterrein of circuit en kunnen de typegoedkeuring (L1e/L3e) en je verzekering beïnvloeden.</p>
    </div>
  </div></Layout>;
}

function TuningComingSoon({ wa }: { wa: string }) {
  return (
    <section className="tuning-soon" aria-labelledby="tuning-soon-heading">
      <div className="tuning-soon-hero">
        <div className="tuning-soon-media">
          <ResponsiveImg src={FALCON_PRO_PHOTO} sizes={TUNING_HERO_SIZES} alt="79Bike Falcon Pro elektrische crossmotor" width={1946} height={1301} className="object-contain" />
        </div>
        <div className="tuning-soon-copy">
          <h2 id="tuning-soon-heading">Geen tuningproducten gevonden</h2>
          <p>Onze tuningproducten komen binnenkort online. Zoek je nu al een specifieke upgrade? Vraag het ons, we bestellen vrijwel elk aftermarket onderdeel.</p>
          <div className="parts-actions">
            <Button asChild className="ec-action"><Link to="/contact"><span>Vraag een upgrade aan</span></Link></Button>
            <Button asChild variant="outline" className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
          </div>
        </div>
      </div>
      <div className="ec-category-heading mt-14"><div><h2>Categorieën</h2><p>Binnenkort online, nu al op aanvraag</p></div></div>
      <ul className="tuning-soon-grid">
        {COMING.map(({ icon: Icon, label }) => (
          <li key={label}>
            <Link to="/contact" className="ec-link-tile is-stack">
              <h3>{label}</h3>
              <span className="ec-card-cta mt-auto pt-4">Vraag aan</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FilterChip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return <Button variant="outline" className={`ec-chip${active ? " is-active" : ""}`} aria-pressed={!!active} onClick={onClick}><span>{children}</span></Button>;
}
