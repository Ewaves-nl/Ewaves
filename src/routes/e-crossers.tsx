import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { Button } from "@/components/ui/button";
import { MessageCircle, PackageCheck, Search as SearchIcon, ShieldCheck, Truck, Wrench, X } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";
import { brands, categories, fetchDbProducts, useDbProducts } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";
import { BRAND_PAGES, ON_REQUEST_BRANDS, SHOWROOM_LINE, brandPage } from "@/lib/business-facts";
import { ECROSSERS_ANSWER } from "@/content/answer-blocks";

type Search = { cat?: "instap" | "gevorderd" | "high-end"; brand?: string };

const SITE_URL = "https://ewaves.nl";
export const Route = createFileRoute("/e-crossers")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    cat: (["instap", "gevorderd", "high-end"] as const).find((c) => c === s.cat),
    brand: typeof s.brand === "string" ? s.brand : undefined,
  }),
  loader: async () => {
    const [{ data }, products] = await Promise.all([supabase
      .from("products")
      .select("slug,name,brand,price")
      .eq("is_visible", true)
      .eq("product_type", "e-crosser")
      .order("is_featured", { ascending: false })
      .order("price", { ascending: true })
      .limit(30), fetchDbProducts()]);
    return { productList: data ?? [], products };
  },
  head: ({ loaderData, matches }) => {
    // This route is also the parent of /e-crossers/$slug: only emit listing
    // metadata (canonical, CollectionPage) when the listing itself is the leaf.
    if (matches[matches.length - 1]?.routeId !== "/e-crossers") return {};
    const list = loaderData?.productList ?? [];
    const url = `${SITE_URL}/e-crossers`;
    const TITLE = "E-crosser kopen: elektrische crossmotor of dirtbike | EWaves";
    const DESC = "Alle e-crossers en elektrische dirtbikes van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx, offroad of met kenteken. Met eigen werkplaats.";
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
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: "E-crossers",
                url,
                description: DESC,
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  { "@type": "ListItem", position: 2, name: "E-crossers", item: url },
                ],
              },
              {
                "@type": "ItemList",
                name: "E-crossers bij EWaves",
                numberOfItems: list.length,
                itemListElement: list.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `${SITE_URL}/e-crossers/${p.slug}`,
                  name: p.name,
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: ECrossers,
});

function ECrossers() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (pathname !== "/e-crossers") {
    return <Outlet />;
  }

  return <ECrossersOverview />;
}

function ECrossersOverview() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hash = useRouterState({ select: (state) => state.location.hash });
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const anchorCat = hydrated ? categories.find((c) => c.id === hash)?.id : undefined;
  const cat = search.cat ?? anchorCat;
  const brand = search.brand;
  const [query, setQuery] = useState("");
  const dbProducts = useDbProducts("e-crosser", Route.useLoaderData()?.products);
  const products = dbProducts ?? [];
  const content = useSiteContent();

  const filtered = useMemo(() => products.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (brand && p.brand !== brand) return false;
    return !query || p.name.toLowerCase().includes(query.toLowerCase());
  }), [cat, brand, query, products]);

  useEffect(() => {
    if (!anchorCat || dbProducts === null) return;
    const frame = requestAnimationFrame(() => document.getElementById(anchorCat)?.scrollIntoView({ behavior: "instant", block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [anchorCat, dbProducts]);

  const setCategory = (value: Search["cat"]) => navigate({ search: { ...search, cat: value }, hash: value ?? "", replace: true });
  const setBrand = (value: string | undefined) => navigate({ search: { ...search, brand: value }, hash, replace: true });
  const resetAll = () => { setQuery(""); void navigate({ search: {}, hash: "", replace: true }); };
  const hasFilters = !!cat || !!brand || !!query;
  const eagerSlugs = new Set(categories.flatMap((c) => filtered.filter((p) => p.category === c.id)).slice(0, 1).map((p) => p.slug));

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <section className="ec-hero">
          <div className="ec-container relative">
            <h1>Elektrische crossmotoren kopen</h1>
            <p className="ec-hero-intro">{ECROSSERS_ANSWER} Een elektrische crossmotor (e-crosser) is een crossmotor die wordt aangedreven door een accu en een elektromotor.</p>
            <p className="ec-hero-intro ec-hero-brands">
              Officieel dealer van {BRAND_PAGES.map((b, i) => <span key={b.to}>{i > 0 && (i === BRAND_PAGES.length - 1 ? " en " : ", ")}<a href={b.to}>{b.brand}</a></span>)}. Ventus en Stark leveren we op aanvraag. Wil je de weg op? Kies een <Link to="/elektrische-crossmotor-met-kenteken">elektrische crossmotor met kenteken</Link>. {SHOWROOM_LINE}
            </p>
            <div className="ec-usps">
              <span><PackageCheck aria-hidden="true" />Uit voorraad / op aanvraag</span>
              <span><ShieldCheck aria-hidden="true" />Fabrieksgarantie</span>
              <span><Wrench aria-hidden="true" />Eigen werkplaats</span>
              <span><Truck aria-hidden="true" />Bezorging NL / BE / DE in overleg</span>
            </div>
          </div>
        </section>

        <div className="ec-filter-bar">
          <div className="ec-container ec-filter-inner">
            <div className="ec-chip-row" role="group" aria-label="Filter op categorie">
              <FilterChip active={!cat} onClick={() => void setCategory(undefined)}>Alle</FilterChip>
              {categories.map((c) => <FilterChip key={c.id} active={cat === c.id} onClick={() => void setCategory(c.id)}>{c.id === "instap" ? "Instap" : c.id === "gevorderd" ? "Gevorderd" : "High-end"}</FilterChip>)}
            </div>
            <p className="ec-result-count" aria-live="polite"><strong>{filtered.length}</strong> modellen</p>
          </div>
        </div>

        <div className="ec-container">
          <div className="ec-tools">
            <div className="ec-brands"><span className="ec-tool-label">Merk</span><div className="ec-chip-row" role="group" aria-label="Filter op merk">
              <FilterChip active={!brand} onClick={() => void setBrand(undefined)}>Alle merken</FilterChip>
              {brands.map((b) => <FilterChip key={b.name} active={brand === b.name} onClick={() => void setBrand(b.name)}>{b.name}</FilterChip>)}
            </div></div>
            {brand && brandPage(brand) && <a href={brandPage(brand)} className="ec-brand-more">Alles over {brand}</a>}
            {brand && (ON_REQUEST_BRANDS as readonly string[]).includes(brand) && <p className="ec-brand-more">{brand} leveren we op aanvraag. <Link to="/contact">Neem contact op</Link></p>}
            <div className="ec-search-row">
              <div className="ec-search"><SearchIcon aria-hidden="true" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek een model…" aria-label="Zoek een model" type="search" /></div>
              <span className="ec-mobile-count" aria-live="polite">{filtered.length} modellen</span>
              {hasFilters && <Button variant="ghost" className="ec-reset" onClick={resetAll}><X aria-hidden="true" />Reset filters</Button>}
            </div>
          </div>

          {dbProducts === null ? <div className="ec-empty" role="status">Modellen laden…</div> : filtered.length === 0 ? <div className="ec-empty">
            {products.length === 0 ? <p>Neem <Link to="/contact">contact op</Link> voor actuele beschikbaarheid.</p> : <><p>Geen modellen gevonden.</p><Button variant="ghost" className="ec-reset" onClick={resetAll}><X aria-hidden="true" />Reset filters</Button></>}
          </div> : categories.map((category) => {
            const models = filtered.filter((p) => p.category === category.id);
            if (!models.length) return null;
            return <section key={category.id} id={category.id} className="ec-category" aria-labelledby={`heading-${category.id}`}>
              <div className="ec-category-heading"><div><h2 id={`heading-${category.id}`}>{category.label}</h2><p>{category.power}</p></div><span>{models.length} modellen</span></div>
              <div className="ec-model-grid">{models.map((p) => <ECrosserModelCard key={p.slug} product={p} eager={eagerSlugs.has(p.slug)} />)}</div>
            </section>;
          })}

          <section className="ec-copy ec-listing-copy" aria-labelledby="dirtbike-heading">
            <h2 id="dirtbike-heading">Elektrische dirtbike kopen: waar let je op?</h2>
            <p>Een elektrische dirtbike, e-crosser of elektrische crossmotor: het zijn namen voor hetzelfde soort motor, met een accu en een elektromotor in plaats van een benzinemotor. Wat je nodig hebt, hangt vooral af van waar je wilt rijden en hoe zwaar en ervaren je bent.</p>
            <p><strong>Dirtbike met kenteken.</strong> Wil je de openbare weg op, kies dan een model met L1e-kenteken (bromfiets, 45 km/u) of L3e-kenteken (motorfiets). Alle modellen met kenteken staan op <Link to="/elektrische-crossmotor-met-kenteken">elektrische crossmotor met kenteken</Link>; meer over rijden met 45 km/u lees je in <a href="/blog/elektrische-crossbrommer-45-km-u">elektrische crossbrommer</a>.</p>
            <p><strong>Voor volwassenen.</strong> Volwassen rijders kiezen meestal een model uit de klasse gevorderd of high-end hierboven: meer vermogen, een grotere accu en een groter frame. Hoe je kiest, lees je in <a href="/blog/elektrische-crossmotor-voor-volwassenen">elektrische crossmotor voor volwassenen</a>.</p>
            <p><strong>Alleen offroad.</strong> Modellen zonder kenteken zijn bedoeld voor privéterrein of een circuit. Ze zijn vaak lichter en voordeliger, en geschikt om mee te beginnen. Lees ook de <a href="/blog/elektrische-dirt-bike-beginners-gids">beginnersgids voor een elektrische dirtbike</a>.</p>
          </section>

          <section className="ec-help">
            <div><h2>Twijfel je welk model bij je past?</h2><p>Bespreek jouw wensen met ons of ervaar het verschil tijdens een proefrit op afspraak.</p></div>
            <div className="ec-help-actions">
              <Button asChild className="ec-action"><Link to="/contact"><span>Plan een proefrit</span></Link></Button>
              <Button asChild variant="outline" className="ec-action ec-outline"><a href={`https://wa.me/${content.company.whatsapp}`} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />WhatsApp ons</span></a></Button>
              <Link to="/vergelijken" className="ec-compare">Bekijk de vergelijkingsgids</Link>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}

function FilterChip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return <Button variant="outline" className={`ec-chip${active ? " is-active" : ""}`} aria-pressed={!!active} onClick={onClick}><span>{children}</span></Button>;
}
