import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Wrench, Package, Gauge, Recycle, MessageCircle, ShieldCheck, Star, Truck } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { ReviewsSection, type Testimonial } from "@/components/site/ReviewsSection";
import { Placeholder } from "@/components/site/Placeholder";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { DetailFaq } from "@/components/site/ProductDetailKit";
import { ReadMore } from "@/components/site/EcMedia";
import { AccentTitle } from "@/components/site/EcPageHero";
import { SectionHead, MoreLink } from "@/components/site/EcSection";
import { categories, fetchDbProducts, formatPrice, useDbProducts, type Product } from "@/lib/products";
import { getProductImage, heroPreloadLink, SIZES, FALCON_PRO_FRONT, FALCON_PRO_PHOTO, ERIDE_30_PHOTO, ALTIS_OMEGA_PHOTO } from "@/lib/images";
import { ResponsiveImg } from "@/components/site/ResponsiveImg";
import { useSiteContent } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";
import { popularProducts } from "@/lib/brand-media";
import { HOME_ADULT, HOME_ANSWER, HOME_EXTRA_FAQS } from "@/content/answer-blocks";
import { GOOGLE_RATING_LABEL } from "@/lib/business-facts";
import { LICENCES } from "@/lib/licence-rules";

const SITE_URL = "https://ewaves.nl";
const HOME_TITLE = "Elektrische crossmotor kopen, ook met kenteken | EWaves";
/** Dealer brands come from business-facts, so the snippet never names a brand we are not dealer of. */
const homeDesc = (from: string) =>
  `Elektrische crossmotor kopen vanaf ${from}: offroad of met L1e/L3e-kenteken, voor volwassenen en jeugd. Officieel dealer met eigen werkplaats in Heemstede.`;
const HOME_DESC = "Elektrische crossmotor of dirtbike kopen, voor volwassenen en jeugd, offroad of met L1e/L3e-kenteken. Officieel dealer met eigen werkplaats in Heemstede.";
/** Preloads the hero photo (LCP); sizes must match the hero <img>. */
/** Rendered width of the hero bike: full width minus padding on phones, beside the text from lg. */
const HERO_SIZES = "(min-width:1024px) min(46vw, 880px), 72vw";
const HERO_PRELOAD = heroPreloadLink(FALCON_PRO_PHOTO, HERO_SIZES);
const BRAND_ROUTES: Record<string, string> = {
  "Sur-Ron": "/sur-ron",
  Talaria: "/talaria",
  "E-Ride Pro": "/e-ride-pro",
  "79Bike": "/79bike",
  Altis: "/altis",
  Apexx: "/apexx",
};
const brandHref = (b: string) => BRAND_ROUTES[b] ?? `/e-crossers?brand=${encodeURIComponent(b)}`;

type BlogCard = { slug: string; title: string; excerpt: string | null; cover_image: string | null; category?: string | null };

const isNew = (p: Product) => !p.isOccasion && p.productType !== "occasion";
const fmtStreet = (s?: string) => {
  const v = (s ?? "").trim().toUpperCase();
  if (v === "L1E") return "L1e";
  if (v === "L3E") return "L3e";
  if (v === "OFFROAD") return "Offroad";
  return s || "—";
};
/** Prefer the "Kenteken" specs row when it lists both classes; the street field stays a single exact value. */
const plateLabel = (p: Product) => {
  const row = p.specs?.find((r) => r.label.toLowerCase() === "kenteken")?.value ?? "";
  if (/L1e/i.test(row) && /L3e/i.test(row)) return "L1e of L3e";
  return fmtStreet(p.street);
};
/** Brand-card photo overrides: gallery shots on a dark background where the main photo is on white. */
const BRAND_PHOTO_MATCH: Record<string, string> = {};
const priced = (list: Product[]) => list.map((p) => p.price).filter((n) => n > 0);

function brandSummaries(products: Product[]) {
  const map = new Map<string, Product[]>();
  for (const p of products) {
    if (!p.brand) continue;
    map.set(p.brand, [...(map.get(p.brand) ?? []), p]);
  }
  return [...map.entries()]
    .map(([brand, list]) => {
      const models = new Set(list.map((p) => p.name)).size;
      const prices = priced(list);
      const photo = list.find((p) => p.imageUrl && isNew(p)) ?? list.find((p) => p.imageUrl) ?? list[0];
      const match = BRAND_PHOTO_MATCH[brand];
      const override = match ? list.flatMap((p) => p.gallery ?? []).find((u) => u.includes(match)) : undefined;
      return { brand, models, from: prices.length ? Math.min(...prices) : 0, photo, photoUrl: override };
    })
    .sort((a, b) => b.models - a.models || a.brand.localeCompare(b.brand));
}

function buildFaqs(products: Product[]) {
  const news = products.filter(isNew);
  const prices = priced(news);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;
  const brandList = [...new Set(news.map((p) => p.brand))].join(", ");
  const l1e = news.filter((p) => fmtStreet(p.street) === "L1e").map((p) => p.name);
  const l3e = news.filter((p) => fmtStreet(p.street) === "L3e").map((p) => p.name);
  const grown = news.filter((p) => p.category === "gevorderd" || p.category === "high-end").map((p) => p.name);
  return [
    { q: "Wat is een e-crosser?", a: "Een e-crosser is een elektrische crossmotor die wordt aangedreven door een accu en een elektromotor. Je hoort ook elektrische crosser, elektrische dirtbike of, met een L1e-kenteken, elektrische crossbrommer: het gaat om hetzelfde soort motor." },
    {
      q: "Welke elektrische crossmotor is geschikt voor volwassenen?",
      a: grown.length
        ? `Volwassen rijders kiezen meestal een model uit de klasse gevorderd of high-end, met meer vermogen en een grotere accu, zoals ${grown.slice(0, 4).join(", ")}. Wil je de weg op, kies dan een uitvoering met L1e- of L3e-kenteken.`
        : "Volwassen rijders kiezen meestal een model uit de klasse gevorderd of high-end, met meer vermogen en een grotere accu. Wil je de weg op, kies dan een uitvoering met L1e- of L3e-kenteken.",
    },
    { q: "Hoe oud moet je zijn voor een elektrische crossmotor?", a: `Op de openbare weg rijd je een L1e-model vanaf ${LICENCES.AM.minAge} jaar met het AM-rijbewijs. Voor een L3e-model heb je een motorrijbewijs nodig, A1 kan vanaf ${LICENCES.A1.minAge} jaar. Op privéterrein of een circuit geldt geen rijbewijsplicht.` },
    {
      q: "Wat kost een elektrische crossmotor?",
      a: prices.length
        ? `In ons huidige aanbod liggen de prijzen van nieuwe e-crossers tussen ${formatPrice(min)} en ${formatPrice(max)}, afhankelijk van merk, vermogen, accu en homologatie.`
        : "Neem contact op voor actuele prijzen.",
    },
    { q: "Welke e-crosser past bij mij?", a: `Dat hangt af van je rijstijl, ervaring en of je op de openbare weg wilt rijden. Wij leveren ${brandList || "diverse merken"} en geven persoonlijk advies in Heemstede.` },
    { q: "Wat is het verschil tussen Talaria en Sur-Ron?", a: `Beide merken maken elektrische crossmotoren in verschillende klassen. Bekijk de specificaties per model of de vergelijkingspagina Talaria vs Sur-Ron voor de verschillen tussen de modellen die wij leveren.` },
    { q: "Heb je een rijbewijs nodig voor een e-crosser?", a: "Op de openbare weg heb je een gehomologeerd model met kenteken nodig: L1e (bromfiets, AM-rijbewijs) of L3e (motor, A1/A2/A-rijbewijs). Modellen zonder kenteken zijn alleen voor privéterrein of circuit." },
    { q: "Hoe snel gaat een elektrische crossmotor?", a: `Een L1e-model is begrensd op 45 km/u${l1e.length ? ` (bijvoorbeeld ${l1e.slice(0, 3).join(", ")})` : ""}. L3e-modellen${l3e.length ? ` zoals ${l3e.slice(0, 3).join(", ")}` : ""} mogen sneller; de topsnelheid staat per model bij de specificaties.` },
    { q: "Hoe ver kun je rijden met een e-crosser?", a: "Het bereik hangt af van de accucapaciteit, rijstijl, gewicht en terrein. De accuspecificaties staan per model op de productpagina." },
    { q: "Wat zijn de voordelen van elektrisch crossen?", a: "Elektrisch crossen geeft direct koppel, weinig geluid, geen uitstoot tijdens het rijden en geen olie of versnellingsbak om te onderhouden." },
    ...HOME_EXTRA_FAQS,
  ];
}

export const Route = createFileRoute("/")({
  loader: async () => {
    const [products, blog, reviews] = await Promise.all([
      fetchDbProducts(["e-crosser", "occasion"]),
      supabase.from("blog_posts").select("slug,title,excerpt,cover_image,category").eq("is_published", true).order("published_at", { ascending: false }).limit(3),
      supabase.from("testimonials").select("id,name,location,rating,quote,product_ref").eq("is_visible", true).order("sort_order").limit(6),
    ]);
    return { products, posts: (blog.data ?? []) as BlogCard[], reviews: (reviews.data ?? []) as Testimonial[] };
  },
  head: ({ loaderData }) => {
    const TITLE = HOME_TITLE;
    const products = loaderData?.products ?? [];
    const brands = brandSummaries(products.filter(isNew)).map((b) => b.brand);
    const entryPrices = priced(products.filter(isNew));
    // Snippet with the live entry price from the product rows; the static text is the fallback.
    const DESC = entryPrices.length ? homeDesc(formatPrice(Math.min(...entryPrices))) : HOME_DESC;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: SITE_URL },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESC },
      ],
      links: [{ rel: "canonical", href: SITE_URL }, ...(HERO_PRELOAD ? [HERO_PRELOAD] : [])],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "FAQPage",
                mainEntity: buildFaqs(products).map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
              },
              { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }] },
              {
                "@type": "ItemList",
                name: "Elektrische crossmotor merken bij EWaves",
                itemListElement: brands.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b, url: `${SITE_URL}${brandHref(b)}` })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: Home,
});

const SNAP = "flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-5 -mx-5 px-5 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:gap-6 sm:overflow-visible";
const SNAP_ITEM = "snap-start shrink-0 w-[82%] sm:w-auto";

function CardCta({ children = "Bekijk" }: { children?: React.ReactNode }) {
  return <span className="ec-card-cta">{children}</span>;
}

function Home() {
  const data = Route.useLoaderData();
  const products = useDbProducts(["e-crosser", "occasion"], data?.products) ?? [];
  const newProducts = products.filter(isNew);
  const reviews = data?.reviews ?? [];
  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <Hero reviews={reviews} />
        <BrandsSection products={newProducts} />
        <CategoriesSection products={newProducts} />
        <PopularSection products={popularProducts(products)} />
        <ERideSection products={newProducts.filter((p) => p.brand === "E-Ride Pro").sort((a, b) => a.price - b.price)} />
        <KentekenSection />
        <AdultSection products={newProducts} />
        <ShopSection />
        <ReviewsSection initial={reviews} />
        <BlogSection posts={data?.posts ?? []} />
        <HomeFAQ faqs={buildFaqs(products)} />
        <SeoText products={newProducts} />
        <VisitCTA />
      </div>
    </Layout>
  );
}

function Hero({ reviews }: { reviews: Testimonial[] }) {
  const trust = [
    { icon: Wrench, label: "Eigen werkplaats Heemstede" },
    { icon: Truck, label: "Bezorging NL/BE/DE" },
    { icon: ShieldCheck, label: "Fabrieksgarantie" },
  ];
  return (
    <section className="ec-hero home-hero flex flex-col lg:block">
      <Link to="/e-crossers/$slug" params={{ slug: "79bike-falcon-pro" }} className="home-hero-photo" aria-label="Bekijk de 79Bike Falcon Pro">
        <ResponsiveImg
          src={FALCON_PRO_PHOTO}
          sizes={HERO_SIZES}
          width={1946}
          height={1301}
          alt="79Bike Falcon Pro elektrische crossmotor in Kenshi Black met paars"
          priority
          className="block w-full h-auto"
        />
        <span className="home-hero-caption">79Bike Falcon Pro</span>
      </Link>
      <div className="ec-container relative home-hero-inner">
        <h1 className="text-balance">
          Elektrische crossmotor kopen met kenteken
        </h1>
        <p className="ec-hero-intro">{HOME_ANSWER}</p>
        <div className="home-hero-actions">
          <Link to="/e-crossers" className="ec-action">
            <span>Bekijk e-crossers</span>
          </Link>
          <Link to="/contact" className="ec-action ec-outline">
            <span>Plan een bezoek</span>
          </Link>
        </div>
        <ul className="ec-usps" aria-label="Waarom EWaves">
          {trust.map(({ icon: Icon, label }) => <li key={label}><Icon aria-hidden="true" strokeWidth={1.75} />{label}</li>)}
          <li><Star aria-hidden="true" strokeWidth={1.75} />Google-beoordeling {GOOGLE_RATING_LABEL}</li>
        </ul>
      </div>
    </section>
  );
}

function BrandsSection({ products }: { products: Product[] }) {
  const list = brandSummaries(products);
  if (!list.length) return null;
  return (
    <section className="ec-section is-band">
      <div className="ec-container">
        <SectionHead title={`Officieel dealer van ${list.length} merken`} accent={`${list.length} merken`} action={<MoreLink href="/e-crossers">Alle e-crossers</MoreLink>} />
        <div className={`${SNAP} sm:grid-cols-2 lg:grid-cols-3`}>
          {list.map((b) => (
            <a key={b.brand} href={brandHref(b.brand)} className={`${SNAP_ITEM} ec-model-card is-link`}>
              <div className="ec-model-image">
                <Placeholder aspect="size-full" className="ec-card-photo" src={b.photoUrl || b.photo?.imageUrl || getProductImage(b.photo?.slug ?? "", b.brand)} alt={`${b.photo?.name ?? b.brand}, ${b.brand} e-crosser`} sizes={SIZES.homeCard} imageClassName="object-contain" />
              </div>
              <div className="ec-model-content">
                <h3>{b.brand}</h3>
                <div className="ec-card-meta">
                  <span>{b.models} {b.models === 1 ? "model" : "modellen"}{b.from > 0 ? `, vanaf ${formatPrice(b.from)}` : ""}</span>
                  <CardCta>Modellen</CardCta>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ERideSection({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="ec-section home-eride">
      <div className="ec-container">
        <SectionHead
          title="Alle E-Ride Pro-modellen op een rij"
          intro="Piekvermogen, accu, gewicht en kenteken van alle E-Ride Pro-modellen die wij leveren."
          action={<><MoreLink href="/e-ride-pro">Alles over E-Ride Pro</MoreLink><MoreLink href="/blog/e-ride-pro-modellen-vergeleken">Modellen vergeleken</MoreLink></>}
        />
        <div className={`${SNAP} sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5`}>
          {products.map((p) => (
            <Link key={p.slug} to="/e-crossers/$slug" params={{ slug: p.slug }} className={`${SNAP_ITEM} ec-model-card is-link`}>
              <div className="ec-model-image">
                <Placeholder aspect="size-full" className="ec-card-photo" src={p.imageUrl || getProductImage(p.slug, p.brand)} alt={`${p.name} elektrische crossmotor`} sizes={SIZES.homeCard5} imageClassName="object-contain" />
              </div>
              <div className="ec-model-content">
                <p className="ec-eyebrow">{p.brand}</p>
                <h3>{p.name}</h3>
                <dl className="ec-model-specs ec-specs-2">
                  {[["Piekvermogen", p.power], ["Accu", p.battery], ["Gewicht", p.weight], ["Kenteken", plateLabel(p)]].map(([k, v]) => (
                    <div key={k} className="min-w-0"><dt>{k}</dt><dd>{v || "—"}</dd></div>
                  ))}
                </dl>
                <div className="ec-model-price !pb-0">
                  <div><strong>{formatPrice(p.price)}</strong></div>
                  <CardCta>Details</CardCta>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Peak kW range from the products' power field (e.g. "16.000 W", "15,8 kW piek"); omitted when none parse. */
function kwRange(list: Product[]) {
  const kws = list.flatMap((p) => {
    const m = (p.power ?? "").match(/(\d+(?:[.,]\d+)*)\s*(k?w)/i);
    if (!m) return [];
    const unit = m[2].toLowerCase();
    const n = unit === "kw" ? Number(m[1].replace(",", ".")) : Number(m[1].replace(/[.,]/g, "")) / 1000;
    return Number.isFinite(n) && n > 0 ? [n] : [];
  });
  if (!kws.length) return "";
  const f = (n: number) => `${Math.round(n * 10) / 10}`.replace(".", ",");
  const lo = Math.min(...kws), hi = Math.max(...kws);
  return lo === hi ? `${f(lo)} kW piek` : `${f(lo)}–${f(hi)} kW piek`;
}

function CategoriesSection({ products }: { products: Product[] }) {
  return (
    <section className="ec-section is-band">
      <div className="ec-container">
        <SectionHead title="Van instapmodel tot high-end" />
        <div className={`${SNAP} sm:grid-cols-3`}>
          {categories.map((c, idx) => {
            const inCat = products.filter((p) => p.category === c.id);
            const prices = priced(inCat);
            const count = new Set(inCat.map((p) => p.name)).size;
            const range = kwRange(inCat);
            return (
              <Link key={c.id} to="/e-crossers" search={{ cat: c.id }} className={`${SNAP_ITEM} ec-model-card is-link`} aria-label={`Bekijk ${c.label}`}>
                <div className="ec-model-image">
                  <Placeholder aspect="size-full" className="ec-card-photo" src={[FALCON_PRO_FRONT, ERIDE_30_PHOTO, ALTIS_OMEGA_PHOTO][idx]} alt={`${c.label} e-crosser categorie`} sizes={SIZES.homeCard} imageClassName="object-contain" />
                </div>
                <div className="ec-model-content">
                  {range && <p className="ec-eyebrow">{range}</p>}
                  <h3>{c.label}</h3>
                  <div className="ec-card-meta">
                    <span>{count > 0 ? `${count} ${count === 1 ? "model" : "modellen"}${prices.length ? `, vanaf ${formatPrice(Math.min(...prices))}` : ""}` : "Op aanvraag"}</span>
                    <CardCta>Modellen</CardCta>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PopularSection({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="ec-section home-popular" aria-labelledby="popular-heading">
      <div className="ec-container">
        <SectionHead id="popular-heading" title="Populair en nieuw binnen" action={<MoreLink href="/e-crossers">Alle e-crossers</MoreLink>} />
        <div className="ec-model-grid">
          {products.map((p) => <ECrosserModelCard key={p.slug} product={p} />)}
        </div>
      </div>
    </section>
  );
}

function KentekenSection() {
  const rows = [
    { t: "L1e", sub: "Bromfiets", items: ["Maximaal 45 km/u", "AM-rijbewijs (bromfiets)", "Gele kentekenplaat"] },
    { t: "L3e", sub: "Motor", items: ["Geen 45 km/u-begrenzing", "Motorrijbewijs A1, A2 of A", "Motorkenteken"] },
  ];
  return (
    <section className="ec-section is-band home-plate">
      <div className="ec-container">
        <SectionHead title="L1e of L3e?" intro="Voor de openbare weg heb je een gehomologeerde e-crosser met kenteken nodig. Het verschil in het kort:" />
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          {rows.map((r) => (
            <div key={r.t} className="ec-panel">
              <div className="home-plate-head"><h3>{r.t}</h3><span>{r.sub}</span></div>
              <ul className="ec-list">
                {r.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="home-links">
          <MoreLink href="/elektrische-crossmotor-met-kenteken">Elektrische crossmotor met kenteken</MoreLink>
          <MoreLink href="/blog/e-crosser-kenteken-l1e-l3e-uitleg">L1e en L3e uitgelegd</MoreLink>
          <MoreLink href="/blog/e-ride-pro-kenteken-l1e-l3e-rijbewijs">E-Ride Pro met kenteken</MoreLink>
          <MoreLink href="/blog/hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor">Hoe oud moet je zijn?</MoreLink>
        </div>
        <div className="home-compare">
          <div className="home-links">
            {COMPARES.map(([label, href]) => <MoreLink key={href} href={href}>{label}</MoreLink>)}
            <MoreLink href="/vergelijken">Beste elektrische crossmotor: alle vergelijkingen</MoreLink>
          </div>
        </div>
      </div>
    </section>
  );
}

const COMPARES = [
  ["Talaria vs Sur-Ron", "/vergelijken/talaria-vs-sur-ron"],
  ["Sur-Ron vs E-Ride Pro", "/vergelijken/sur-ron-vs-e-ride-pro"],
  ["Talaria vs E-Ride Pro", "/vergelijken/talaria-vs-e-ride-pro"],
  ["79Bike vs E-Ride Pro", "/vergelijken/79bike-vs-e-ride-pro"],
  ["Sur-Ron vs 79Bike", "/vergelijken/sur-ron-vs-79bike"],
  ["Talaria vs 79Bike", "/vergelijken/talaria-vs-79bike"],
] as const;

function ShopSection() {
  const items = [
    { icon: Wrench, title: "Onderhoud & reparatie", text: "Service en reparaties in onze eigen werkplaats in Heemstede.", href: "/werkplaats" },
    { icon: Package, title: "Onderdelen", text: "Onderdelen voor onder meer 79Bike en Altis, online te bestellen.", href: "/onderdelen" },
    { icon: Gauge, title: "Tuning", text: "Aftermarket-upgrades voor je e-crosser.", href: "/tuning" },
    { icon: Recycle, title: "Occasions", text: "Gebruikte e-crossers, gecontroleerd vóór levering.", href: "/occasions" },
  ];
  return (
    <section className="ec-section is-band">
      <div className="ec-container">
        <SectionHead title="Ook na aankoop bij ons terecht" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map(({ icon: I, title, text, href }) => (
            <a key={href} href={href} className="ec-link-tile is-stack">
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="ec-card-cta mt-auto pt-5">Meer over {title.toLowerCase()}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function BlogSection({ posts }: { posts: BlogCard[] }) {
  if (!posts.length) return null;
  return (
    <section className="ec-section is-band home-blog">
      <div className="ec-container">
        <SectionHead eyebrow="Blog & nieuws" title="Vragen? Hier staat het antwoord" intro="Kenteken, rijbewijs, onderhoud, reviews en het laatste nieuws uit Heemstede." action={<MoreLink href="/blog">Naar blog & nieuws</MoreLink>} />
        <div className={`${SNAP} sm:grid-cols-3`}>
          {posts.map((p) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className={`${SNAP_ITEM} ec-model-card is-link`}>
              <div className="ec-model-image ec-card-cover">
                {p.cover_image && (
                  <ResponsiveImg src={p.cover_image} sizes="(min-width:1600px) 500px, (min-width:640px) 31vw, 82vw" alt={p.title} width={800} height={500} />
                )}
              </div>
              <div className="ec-model-content">
                <h3>{p.title}</h3>
                {p.excerpt && <p className="ec-model-description">{p.excerpt}</p>}
                <div className="ec-card-meta"><span>{p.category === "nieuws" ? "Nieuws" : "Blog"}</span><CardCta>Lees artikel</CardCta></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** "Elektrische crossmotor voor volwassenen": copy from src/content, models and facts from the product rows. */
function AdultSection({ products }: { products: Product[] }) {
  const news = products.filter(isNew);
  const rows = news.filter((p) => p.category === "gevorderd" || p.category === "high-end").sort((a, b) => a.price - b.price);
  const entry = news.filter((p) => p.category === "instap").sort((a, b) => a.price - b.price);
  if (!rows.length) return null;
  return (
    <section className="ec-section" aria-labelledby="adult-heading">
      <div className="ec-container">
        <div className="ec-copy">
          <h2 id="adult-heading" className="ec-bar-heading"><span><AccentTitle text={HOME_ADULT.title} accent="volwassenen" /></span></h2>
          {HOME_ADULT.paragraphs.map((t) => <p key={t}>{t}</p>)}
        </div>
        <div className="ec-table-wrap mt-8">
          <table className="ec-table min-w-[640px]">
            <thead><tr><th>Model</th><th>Vermogen</th><th>Gewicht</th><th>Kenteken</th><th>Prijs</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.slug}>
                  <td><Link to="/e-crossers/$slug" params={{ slug: p.slug }} className="underline">{p.name}</Link></td>
                  <td>{p.power || "—"}</td>
                  <td>{p.weight || "—"}</td>
                  <td>{plateLabel(p)}</td>
                  <td className="is-price">{formatPrice(p.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ec-copy">
          {entry.length > 0 && (
            <p>
              Instapmodellen in ons aanbod:{" "}
              {entry.map((p, i) => (
                <span key={p.slug}>{i > 0 && ", "}<Link to="/e-crossers/$slug" params={{ slug: p.slug }} className="underline">{p.name}</Link> ({formatPrice(p.price)})</span>
              ))}.
            </p>
          )}
          <p>
            Bekijk elke <Link to="/elektrische-crossmotor-met-kenteken" className="underline">elektrische crossmotor met kenteken</Link>, de <Link to="/vergelijken" className="underline">beste elektrische crossmotor per situatie</Link>, onze <Link to="/occasions" className="underline">occasions</Link> of lees meer over <Link to="/service" className="underline">service en garantie</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

function HomeFAQ({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section className="ec-section">
      <div className="ec-container ec-narrow">
        <SectionHead title="Vragen over e-crossers" />
        <DetailFaq faqs={faqs} />
      </div>
    </section>
  );
}

function SeoText({ products }: { products: Product[] }) {
  const names = [...new Set(products.map((p) => p.name))];
  const brands = [...new Set(products.map((p) => p.brand))];
  return (
    <section className="ec-section is-band home-seo">
      <div className="ec-container">
        <div className="ec-copy">
          <h2 className="ec-bar-heading"><span><AccentTitle text="Elektrische crossmotor kopen bij EWaves" accent="EWaves" /></span></h2>
          <p>
            EWaves is een e-crosser dealer in Heemstede. Wij verkopen elektrische crossmotoren van {brands.join(", ")}, met en zonder kenteken.
            Een e-crosser (elektrische crossmotor, ook wel elektrische dirtbike of crossbrommer genoemd) rijdt op een accu en een elektromotor: direct koppel, weinig geluid en geen uitstoot tijdens het rijden. Met de juiste homologatie mag hij ook de openbare weg op.
          </p>
          <ReadMore>
          <p>
            In ons huidige aanbod vind je onder meer {names.slice(0, 8).join(", ")}. Per model zie je de specificaties zoals vermogen, accu, gewicht en kentekenklasse, zodat je modellen eerlijk kunt vergelijken.
          </p>
          <p>
            Zoek je een elektrische crossmotor voor volwassenen, kijk dan naar de gevorderde en high-end modellen: meer vermogen, een grotere accu en een stevig onderstel. Voor jongere of lichtere rijders zijn de instapmodellen en compacte pitbikes geschikter.
          </p>
          <p>
            Wil je de weg op? Kies dan een L1e-model (45 km/u, AM-rijbewijs) of een L3e-model (motorkenteken, A1/A2/A-rijbewijs). Wij helpen bij de keuze en leveren in Nederland, België en Duitsland.
          </p>
          <p>
            Na aankoop kun je voor onderhoud, reparaties, onderdelen en tuning terecht in onze eigen werkplaats. Kom langs op afspraak om de modellen zelf te bekijken.
          </p>
          </ReadMore>
        </div>
      </div>
    </section>
  );
}

function VisitCTA() {
  const { company } = useSiteContent();
  const wa = (company.whatsapp || "31613793079").replace(/\D/g, "");
  return (
    <div className="ec-container">
      <section className="ec-help ec-detail-help home-visit" aria-labelledby="visit-heading">
        <div>
          <h2 id="visit-heading" className="mt-3"><AccentTitle text="Eerst zelf zien? Kom langs" accent="Kom langs" /></h2>
          <p className="home-visit-address">
            <MapPin aria-hidden="true" />Cruquiusweg 114A-04, 2103 LT Heemstede, op afspraak
          </p>
        </div>
        <div className="ec-help-actions">
          <Link to="/contact" className="ec-action"><span>Plan een bezoek</span></Link>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="ec-action ec-outline">
            <span><MessageCircle aria-hidden="true" />WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
