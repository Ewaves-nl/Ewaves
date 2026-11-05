import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Wrench, Package, Gauge, Recycle, MessageCircle, Star } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { ReviewsSection, type Testimonial } from "@/components/site/ReviewsSection";
import { Placeholder } from "@/components/site/Placeholder";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { categories, fetchDbProducts, formatPrice, useDbProducts, type Product } from "@/lib/products";
import { storageImg, storageSrcSet, getProductImage } from "@/lib/images";
import { useSiteContent } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";
import instapImg from "@/assets/instap-falcon.png.asset.json";
import gevorderdImg from "@/assets/gevorderd-cover.png.asset.json";
import highendImg from "@/assets/highend-cover.png.asset.json";
import heroBgBike from "@/assets/hero-bg-bike.png.asset.json";

const SITE_URL = "https://ewaves.nl";
const BRAND_ROUTES: Record<string, string> = {
  "Sur-Ron": "/sur-ron",
  Talaria: "/talaria",
  "E-Ride Pro": "/e-ride-pro",
  "79Bike": "/79bike",
  Apexx: "/apexx",
};
const brandHref = (b: string) => BRAND_ROUTES[b] ?? `/e-crossers?brand=${encodeURIComponent(b)}`;

type BlogCard = { slug: string; title: string; excerpt: string | null; cover_image: string | null };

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
const BRAND_PHOTO_MATCH: Record<string, string> = { Apexx: "maverick-1-" };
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

/** Unique by name (new beats occasion), featured first, brands interleaved, max 8. */
function popularProducts(products: Product[]) {
  const byName = new Map<string, Product>();
  for (const p of products) {
    const cur = byName.get(p.name);
    if (!cur || (!isNew(cur) && isNew(p))) byName.set(p.name, p);
  }
  const unique = [...byName.values()].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured));
  const buckets = new Map<string, Product[]>();
  for (const p of unique) buckets.set(p.brand, [...(buckets.get(p.brand) ?? []), p]);
  const out: Product[] = [];
  while (out.length < 8 && [...buckets.values()].some((b) => b.length)) {
    for (const b of buckets.values()) {
      const next = b.shift();
      if (next && out.length < 8) out.push(next);
    }
  }
  return out;
}

function buildFaqs(products: Product[]) {
  const news = products.filter(isNew);
  const prices = priced(news);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;
  const brandList = [...new Set(news.map((p) => p.brand))].join(", ");
  const l1e = news.filter((p) => fmtStreet(p.street) === "L1e").map((p) => p.name);
  const l3e = news.filter((p) => fmtStreet(p.street) === "L3e").map((p) => p.name);
  return [
    { q: "Wat is een e-crosser?", a: "Een e-crosser is een elektrische crossmotor die wordt aangedreven door een accu en een elektromotor." },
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
  ];
}

export const Route = createFileRoute("/")({
  loader: async () => {
    const [products, blog, reviews] = await Promise.all([
      fetchDbProducts(["e-crosser", "occasion"]),
      supabase.from("blog_posts").select("slug,title,excerpt,cover_image").eq("is_published", true).order("published_at", { ascending: false }).limit(3),
      supabase.from("testimonials").select("id,name,location,rating,quote,product_ref").eq("is_visible", true).order("sort_order").limit(6),
    ]);
    return { products, posts: (blog.data ?? []) as BlogCard[], reviews: (reviews.data ?? []) as Testimonial[] };
  },
  head: ({ loaderData }) => {
    const TITLE = "E-crosser kopen: Sur-Ron, Talaria, E-Ride Pro | EWaves";
    const products = loaderData?.products ?? [];
    const brands = brandSummaries(products.filter(isNew)).map((b) => b.brand);
    const DESC = `Elektrische crossmotor kopen bij EWaves — ${brands.join(", ") || "Sur-Ron, Talaria, E-Ride Pro"}. Met kenteken (L1e/L3e), eigen werkplaats in Heemstede en bezorging in NL, BE en DE.`;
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
      links: [{ rel: "canonical", href: SITE_URL }],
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

const H2 = "font-display text-3xl lg:text-5xl font-semibold leading-tight text-balance";
const EYEBROW = "text-xs uppercase tracking-[0.3em] text-brand mb-4";
const WRAP = "mx-auto max-w-7xl px-6 lg:px-10";
const SNAP = "flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-6 px-6 pb-2 sm:mx-0 sm:px-0 sm:grid sm:overflow-visible";
const SNAP_ITEM = "snap-start shrink-0 w-[82%] sm:w-auto";

function SectionHead({ eyebrow, title, intro, action }: { eyebrow: string; title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 lg:mb-12">
      <div className="max-w-2xl">
        <p className={EYEBROW}>{eyebrow}</p>
        <h2 className={H2}>{title}</h2>
        {intro && <p className="mt-4 text-foreground/70 leading-relaxed">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:opacity-80 transition self-start lg:self-auto">
      {children} <ArrowRight className="size-4" aria-hidden="true" />
    </a>
  );
}

function Home() {
  const data = Route.useLoaderData();
  const products = useDbProducts(["e-crosser", "occasion"], data?.products) ?? [];
  const newProducts = products.filter(isNew);
  const reviews = data?.reviews ?? [];
  return (
    <Layout>
      <Hero brands={brandSummaries(newProducts).map((b) => b.brand)} reviews={reviews} />
      <BrandsSection products={newProducts} />
      <ERideSection products={newProducts.filter((p) => p.brand === "E-Ride Pro").sort((a, b) => a.price - b.price)} />
      <CategoriesSection products={newProducts} />
      <PopularSection products={popularProducts(products)} />
      <KentekenSection />
      <CompareSection />
      <ShopSection />
      <ReviewsSection initial={reviews} />
      <BlogSection posts={data?.posts ?? []} />
      <HomeFAQ faqs={buildFaqs(products)} />
      <SeoText products={newProducts} />
      <VisitCTA />
    </Layout>
  );
}

function Hero({ brands, reviews }: { brands: string[]; reviews: Testimonial[] }) {
  const avg = reviews.length ? Math.round((reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length) * 10) / 10 : 0;
  const trust = ["Eigen werkplaats Heemstede", "Bezorging NL/BE/DE", "Fabrieksgarantie", "14 dagen bedenktijd"];
  return (
    <section className="relative overflow-hidden bg-background border-b border-border flex flex-col-reverse lg:block">
      <div className="relative lg:static">
      <img
          src={storageImg(heroBgBike.url, 1024)}
          srcSet={storageSrcSet(heroBgBike.url)}
          sizes="100vw"
          width={1080}
          height={1080}
          alt="Elektrische crossmotor in de EWaves showroom"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block w-full aspect-[4/3] object-cover object-center lg:absolute lg:inset-0 lg:size-full lg:aspect-auto lg:opacity-50"
        />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-br from-background via-background/80 to-background/30" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-background to-transparent lg:hidden" />
      </div>
      <div className={`relative ${WRAP} pt-14 pb-8 lg:py-32`}>
        <p className={EYEBROW}>E-crosser dealer in Heemstede</p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold leading-[1.02] tracking-tight text-balance max-w-4xl">
          Elektrische crossmotor kopen — <span className="text-brand">met kenteken</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-foreground/70 leading-relaxed">
          {brands.length ? `${brands.join(", ")} — ` : ""}uit voorraad of op aanvraag. Advies, aflevering en onderhoud vanuit onze eigen werkplaats.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link to="/e-crossers" className="group inline-flex items-center justify-center gap-2 h-13 py-4 px-7 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition">
            Bekijk e-crossers <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </Link>
          <Link to="/contact" className="inline-flex items-center justify-center gap-2 py-4 px-7 rounded-full border border-border bg-surface/40 hover:border-brand transition font-medium">
            Plan een bezoek
          </Link>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-foreground/75" aria-label="Waarom EWaves">
          {trust.map((t) => (
            <li key={t} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />{t}</li>
          ))}
          {avg > 0 && (
            <li className="flex items-center gap-2">
              <Star className="size-4 fill-brand text-brand" aria-hidden="true" />Google {avg.toFixed(1).replace(".", ",")}/5 ({reviews.length} reviews)
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

function BrandsSection({ products }: { products: Product[] }) {
  const list = brandSummaries(products);
  if (!list.length) return null;
  return (
    <section className="py-16 lg:py-20 bg-surface border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="De merken die wij verkopen" title="Kies je merk." action={<MoreLink href="/e-crossers">Alle e-crossers</MoreLink>} />
        <div className={`${SNAP} sm:grid-cols-2 lg:grid-cols-3`}>
          {list.map((b) => (
            <a key={b.brand} href={brandHref(b.brand)} className={`${SNAP_ITEM} group rounded-3xl border border-border bg-background overflow-hidden hover:border-brand/50 transition`}>
              <Placeholder aspect="aspect-[4/3]" src={b.photoUrl || b.photo?.imageUrl || getProductImage(b.photo?.slug ?? "", b.brand)} alt={`${b.photo?.name ?? b.brand} — ${b.brand} e-crosser`} className="!bg-background" imageClassName="object-contain p-6" />
              <div className="p-6">
                <h3 className="font-display text-xl font-semibold group-hover:text-brand transition">{b.brand}</h3>
                <div className="mt-3 flex items-center justify-between text-sm text-foreground/60">
                  <span>{b.models} {b.models === 1 ? "model" : "modellen"}{b.from > 0 ? ` · vanaf ${formatPrice(b.from)}` : ""}</span>
                  <span className="text-brand font-semibold">Bekijk →</span>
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
    <section className="py-16 lg:py-20 bg-background border-b border-border">
      <div className={WRAP}>
        <SectionHead
          eyebrow="Uitgelicht · E-Ride Pro"
          title="De E-Ride Pro-modellen naast elkaar."
          intro="Piekvermogen, accu, gewicht en kenteken van alle E-Ride Pro-modellen die wij leveren."
          action={<div className="flex flex-col gap-2"><MoreLink href="/e-ride-pro">Alles over E-Ride Pro</MoreLink><MoreLink href="/blog/e-ride-pro-modellen-vergeleken">Modellen vergeleken</MoreLink></div>}
        />
        <div className={`${SNAP} sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5`}>
          {products.map((p) => (
            <Link key={p.slug} to="/e-crossers/$slug" params={{ slug: p.slug }} className={`${SNAP_ITEM} group rounded-3xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition flex flex-col`}>
              <Placeholder aspect="aspect-[4/3]" src={p.imageUrl || getProductImage(p.slug, p.brand)} alt={`${p.name} elektrische crossmotor`} imageClassName="object-contain p-4" />
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-display text-lg font-semibold group-hover:text-brand transition">{p.name}</h3>
                <dl className="mt-4 space-y-2 text-sm flex-1">
                  {[["Piekvermogen", p.power], ["Accu", p.battery], ["Gewicht", p.weight], ["Kenteken", plateLabel(p)]].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-b border-border/60 pb-2 last:border-0"><dt className="text-foreground/55">{k}</dt><dd className="font-medium break-words text-right">{v || "—"}</dd></div>
                  ))}
                </dl>
                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                  <span className="font-display text-lg font-semibold">{formatPrice(p.price)}</span>
                  <span className="text-sm text-brand font-semibold">Bekijk →</span>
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
  return lo === hi ? `${f(lo)} kW` : `${f(lo)} — ${f(hi)} kW piek`;
}

function CategoriesSection({ products }: { products: Product[] }) {
  return (
    <section className="py-16 lg:py-20 bg-surface border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="Kies op niveau" title="Het juiste model voor jouw niveau." />
        <div className={`${SNAP} sm:grid-cols-3`}>
          {categories.map((c, idx) => {
            const inCat = products.filter((p) => p.category === c.id);
            const prices = priced(inCat);
            const count = new Set(inCat.map((p) => p.name)).size;
            return (
              <Link key={c.id} to="/e-crossers" search={{ cat: c.id }} className={`${SNAP_ITEM} group rounded-3xl border border-border bg-background overflow-hidden hover:border-brand/50 transition`} aria-label={`Bekijk ${c.label}`}>
                <Placeholder aspect="aspect-[4/3]" src={[instapImg.url, gevorderdImg.url, highendImg.url][idx]} alt={`${c.label} e-crosser categorie`} imageClassName="object-contain p-4" />
                <div className="p-6">
                  {kwRange(inCat) && <div className="text-xs uppercase tracking-[0.2em] text-foreground/50">{kwRange(inCat)}</div>}
                  <h3 className="font-display text-xl font-semibold mt-2 group-hover:text-brand transition">{c.label}</h3>
                  <div className="mt-3 flex items-center justify-between text-sm text-foreground/60">
                    <span>{count > 0 ? `${count} ${count === 1 ? "model" : "modellen"}${prices.length ? ` · vanaf ${formatPrice(Math.min(...prices))}` : ""}` : "Op aanvraag"}</span>
                    <span className="text-brand font-semibold">Bekijk →</span>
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
    <section className="ewaves-theme ec-overview home-popular py-16 lg:py-20 border-b border-border" aria-labelledby="popular-heading">
      <div className={WRAP}>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <p className={EYEBROW}>Populair & nieuw binnen</p>
            <h2 id="popular-heading" className={`${H2} home-h2`}>Uit onze showroom.</h2>
          </div>
          <MoreLink href="/e-crossers">Alle e-crossers</MoreLink>
        </div>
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
    <section className="py-16 lg:py-20 bg-background border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="Kenteken in 30 seconden" title="L1e of L3e?" intro="Wil je de openbare weg op, dan heb je een gehomologeerde e-crosser met kenteken nodig. Dit is het verschil." />
        <div className="grid sm:grid-cols-2 gap-4">
          {rows.map((r) => (
            <div key={r.t} className="rounded-3xl border border-border bg-surface p-6 lg:p-8">
              <div className="flex items-baseline gap-3"><h3 className="font-display text-2xl font-semibold text-brand">{r.t}</h3><span className="text-sm text-foreground/60">{r.sub}</span></div>
              <ul className="mt-5 space-y-3">
                {r.items.map((i) => <li key={i} className="flex gap-3 text-foreground/80"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-8">
          <MoreLink href="/blog/e-crosser-kenteken-l1e-l3e-uitleg">L1e en L3e uitgelegd</MoreLink>
          <MoreLink href="/blog/e-ride-pro-kenteken-l1e-l3e-rijbewijs">E-Ride Pro met kenteken</MoreLink>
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

function CompareSection() {
  return (
    <section className="py-16 lg:py-20 bg-surface border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="Vergelijken" title="Twijfel tussen twee merken?" action={<MoreLink href="/vergelijken">Alle vergelijkingen</MoreLink>} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMPARES.map(([label, href]) => (
            <a key={href} href={href} className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-background px-6 py-5 hover:border-brand/50 transition">
              <h3 className="font-display text-lg font-semibold group-hover:text-brand transition">{label}</h3>
              <ArrowRight className="size-4 text-brand shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ShopSection() {
  const items = [
    { icon: Wrench, title: "Onderhoud & reparatie", text: "Service en reparaties in onze eigen werkplaats in Heemstede.", href: "/werkplaats" },
    { icon: Package, title: "Onderdelen", text: "Onderdelen voor onder meer 79Bike en Altis, online te bestellen.", href: "/onderdelen" },
    { icon: Gauge, title: "Tuning", text: "Aftermarket-upgrades voor je e-crosser.", href: "/tuning" },
    { icon: Recycle, title: "Occasions", text: "Gebruikte e-crossers, gecontroleerd vóór levering.", href: "/occasions" },
  ];
  return (
    <section className="py-16 lg:py-20 bg-background border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="Werkplaats & shop" title="Ook na aankoop bij ons terecht." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map(({ icon: I, title, text, href }) => (
            <a key={href} href={href} className="group rounded-3xl border border-border bg-surface p-6 hover:border-brand/50 transition">
              <I className="size-6 text-brand" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold group-hover:text-brand transition">{title}</h3>
              <p className="mt-2 text-sm text-foreground/65 leading-relaxed">{text}</p>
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
    <section className="py-16 lg:py-20 bg-surface border-b border-border">
      <div className={WRAP}>
        <SectionHead eyebrow="Blog" title="Laatste artikelen." action={<MoreLink href="/blog">Alle artikelen</MoreLink>} />
        <div className={`${SNAP} sm:grid-cols-3`}>
          {posts.map((p) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className={`${SNAP_ITEM} group rounded-3xl border border-border bg-background overflow-hidden hover:border-brand/50 transition`}>
              <div className="aspect-[16/10] bg-muted overflow-hidden">
                {p.cover_image && (
                  <img src={storageImg(p.cover_image, 800)} srcSet={storageSrcSet(p.cover_image, [400, 800, 1200])} sizes="(min-width:640px) 33vw, 82vw" alt={p.title} loading="lazy" decoding="async" width={800} height={500} className="size-full object-cover" />
                )}
              </div>
              <div className="p-6">
                <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-brand transition">{p.title}</h3>
                {p.excerpt && <p className="mt-2 text-sm text-foreground/65 leading-relaxed line-clamp-3">{p.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeFAQ({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section className="py-16 lg:py-20 bg-background border-b border-border">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <SectionHead eyebrow="Veelgestelde vragen" title="Vragen over e-crossers." />
        <div className="divide-y divide-border border-y border-border">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold">
                <h3 className="text-base lg:text-lg">{f.q}</h3>
                <span className="text-brand transition group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-foreground/70 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function SeoText({ products }: { products: Product[] }) {
  const names = [...new Set(products.map((p) => p.name))];
  const brands = [...new Set(products.map((p) => p.brand))];
  return (
    <section className="py-16 lg:py-20 bg-surface border-b border-border">
      <div className="mx-auto max-w-4xl px-6 lg:px-10 text-foreground/75 leading-relaxed space-y-4">
        <h2 className={`${H2} text-foreground`}>Elektrische crossmotor kopen bij EWaves</h2>
        <p>
          EWaves is een e-crosser dealer in Heemstede. Wij verkopen elektrische crossmotoren van {brands.join(", ")}, met en zonder kenteken.
          Een e-crosser combineert direct koppel met weinig geluid en geen uitstoot tijdens het rijden, wat hem geschikt maakt voor offroad en — met de juiste homologatie — voor de openbare weg.
        </p>
        <p>
          In ons huidige aanbod vind je onder meer {names.slice(0, 8).join(", ")}. Per model zie je de specificaties zoals vermogen, accu, gewicht en kentekenklasse, zodat je modellen eerlijk kunt vergelijken.
        </p>
        <p>
          Wil je de weg op? Kies dan een L1e-model (45 km/u, AM-rijbewijs) of een L3e-model (motorkenteken, A1/A2/A-rijbewijs). Wij helpen bij de keuze en leveren in Nederland, België en Duitsland.
        </p>
        <p>
          Na aankoop kun je voor onderhoud, reparaties, onderdelen en tuning terecht in onze eigen werkplaats. Kom langs op afspraak om de modellen in het echt te bekijken.
        </p>
      </div>
    </section>
  );
}

function VisitCTA() {
  const { company } = useSiteContent();
  const wa = (company.whatsapp || "31613793079").replace(/\D/g, "");
  return (
    <section className="py-16 lg:py-20 bg-background">
      <div className="mx-auto max-w-4xl px-6 lg:px-10 text-center">
        <p className={EYEBROW}>Bezoek op afspraak</p>
        <h2 className={H2}>Eerst zelf zien? Kom langs.</h2>
        <p className="mt-5 flex items-center justify-center gap-2 text-foreground/75">
          <MapPin className="size-4 text-brand shrink-0" aria-hidden="true" />Cruquiusweg 114A-04, 2103 LT Heemstede · op afspraak
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/contact" className="inline-flex items-center justify-center py-4 px-7 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition">Plan een bezoek</Link>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 py-4 px-7 rounded-full border border-border hover:border-brand transition font-medium">
            <MessageCircle className="size-4" aria-hidden="true" />WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
