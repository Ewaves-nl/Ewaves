import { Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { fetchDbProducts, useDbProducts, type Brand, type Product } from "@/lib/products";
import { useLoaderData } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Wrench, Truck, MapPin, BatteryCharging, Gauge, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export type BrandFaq = { q: string; a: string };

export type BrandSpotlight = {
  eyebrow: string;
  title: string;
  subtitle: string;
  bullets: string[];
  primaryCta: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
};

export type BrandHubProps = {
  brand: Brand;
  eyebrow: string;
  title: string;
  intro: string;
  about: ReactNode;
  extendedSections?: ReactNode;
  highlights: { icon: "battery" | "gauge" | "shield" | "wrench" | "truck" | "map"; label: string; value: string }[];
  bullets: string[];
  faqs: BrandFaq[];
  relatedLinks: { label: string; to: string }[];
  spotlight?: BrandSpotlight;
  showPromotionalClaims?: boolean;
};


const ICONS = {
  battery: BatteryCharging,
  gauge: Gauge,
  shield: ShieldCheck,
  wrench: Wrench,
  truck: Truck,
  map: MapPin,
};

export function BrandHub({ brand, eyebrow, title, intro, about, extendedSections, highlights, bullets, faqs, relatedLinks, spotlight, showPromotionalClaims = true }: BrandHubProps) {
  const loaderData = useLoaderData({ strict: false }) as { products?: Product[] } | undefined;
  const products = useDbProducts(["e-crosser", "occasion"], loaderData?.products) ?? [];
  const brandProducts = products.filter((p) => String(p.brand).toLowerCase() === brand.toLowerCase());

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "E-crossers", to: "/e-crossers" }, { label: brand }]} />
      </div>
      <PageHeader eyebrow={eyebrow} title={title} description={intro} />

      {spotlight && (
        <section className="py-14 lg:py-20 bg-gradient-to-br from-surface via-background to-surface border-b border-border">
          <div className="mx-auto max-w-5xl px-6 lg:px-10">
            <div className="rounded-3xl border border-brand/30 bg-background/60 backdrop-blur p-8 lg:p-12 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 size-64 rounded-full bg-brand/20 blur-3xl pointer-events-none" />
              <p className="text-xs uppercase tracking-[0.3em] text-brand">{spotlight.eyebrow}</p>
              <h2 className="mt-3 font-display text-3xl lg:text-5xl font-semibold leading-tight">
                {spotlight.title}
              </h2>
              <p className="mt-4 text-lg text-foreground/70 max-w-2xl leading-relaxed">{spotlight.subtitle}</p>
              <ul className="mt-6 grid sm:grid-cols-2 gap-3 max-w-2xl">
                {spotlight.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-sm text-foreground/85">
                    <CheckCircle2 className="size-4 text-brand mt-1 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={spotlight.primaryCta.to} className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
                  {spotlight.primaryCta.label} <ArrowRight className="size-4" />
                </Link>
                {spotlight.secondaryCta && (
                  <Link to={spotlight.secondaryCta.to} className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-border bg-surface/40 hover:bg-surface/80 transition font-medium">
                    {spotlight.secondaryCta.label}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 lg:py-20 bg-background border-b border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {highlights.map((h) => {
              const Icon = ICONS[h.icon];
              return (
                <div key={h.label} className="rounded-2xl border border-border bg-surface p-5">
                  <Icon className="size-5 text-brand mb-3" />
                  <div className="text-xs uppercase tracking-[0.2em] text-foreground/50">{h.label}</div>
                  <div className="mt-1 font-display text-lg font-semibold">{h.value}</div>
                </div>
              );
            })}
          </div>

          <div className="prose prose-invert mt-12 max-w-none text-foreground/80 leading-relaxed">
            {about}
          </div>

          <ul className="mt-10 grid sm:grid-cols-2 gap-3">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm text-foreground/80">
                <CheckCircle2 className="size-4 text-brand mt-1 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {extendedSections && (
        <section className="py-16 lg:py-20 bg-background border-b border-border">
          <div className="mx-auto max-w-4xl px-6 lg:px-10 prose prose-invert max-w-none text-foreground/80 leading-relaxed prose-headings:font-display prose-headings:text-foreground prose-h2:text-3xl prose-h2:font-semibold prose-h2:mt-14 prose-h2:mb-4 prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-3 prose-strong:text-foreground">
            {extendedSections}
          </div>
        </section>
      )}


      {brandProducts.length > 0 && (
        <section className="py-16 lg:py-20 bg-surface border-b border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <h2 className="font-display text-3xl lg:text-4xl font-semibold">
                {brand} modellen bij EWaves
              </h2>
              <Link to="/e-crossers" search={{ brand }} className="text-sm text-foreground/70 hover:text-brand">
                Alle {brand} modellen →
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandProducts.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {showPromotionalClaims && brand.toLowerCase() !== "79bike" && (
        <section className="py-14 bg-background border-b border-border">
          <div className="mx-auto max-w-5xl px-6 lg:px-10">
            <div className="rounded-2xl border border-brand/30 bg-surface/50 p-6 lg:p-8 flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-brand mb-2">Ook interessant</p>
                <h3 className="font-display text-xl lg:text-2xl font-semibold">
                  Zoek je vergelijkbare specs voor minder geld?
                </h3>
                <p className="mt-2 text-foreground/70 max-w-2xl">
                  De <strong>79Bike Falcon Pro</strong> levert 10 kW, 72V/35Ah LG-accu en L1e-kenteken — vaak honderden euro's voordeliger dan een vergelijkbare {brand}. Onze bestseller van 2026.
                </p>
              </div>
              <Link to="/e-crossers/$slug" params={{ slug: "79bike-falcon-pro" }} className="shrink-0 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
                Bekijk Falcon Pro <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 lg:py-20 bg-background border-b border-border">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">FAQ</p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold mb-10">
            Veelgestelde vragen over {brand}
          </h2>
          <div className="divide-y divide-border border-y border-border">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                  <span className="font-semibold text-foreground/90">{f.q}</span>
                  <span className="text-brand text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-foreground/70 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-surface">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-6">Verder lezen</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedLinks.map((l) => (
              <a key={l.to} href={l.to} className="rounded-2xl border border-border bg-background p-5 hover:border-brand/50 transition group flex items-center justify-between">
                <span className="font-medium">{l.label}</span>
                <ArrowRight className="size-4 text-foreground/40 group-hover:text-brand group-hover:translate-x-1 transition" />
              </a>
            ))}
          </div>

          {showPromotionalClaims && <div className="mt-12 rounded-3xl border border-border bg-background p-8 text-center">
            <h3 className="font-display text-2xl font-semibold">Twijfel je tussen modellen?</h3>
            <p className="mt-3 text-foreground/60 max-w-xl mx-auto">
              We rijden elk {brand} model zelf. Bel, mail of WhatsApp voor eerlijk advies.
            </p>
            <Link to="/contact" className="mt-6 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
              Persoonlijk advies
            </Link>
          </div>}
        </div>
      </section>
    </Layout>
  );
}

export type BrandProductForSchema = { slug: string; name: string; price?: number | null };

export function brandHubHead({
  slug, title, desc, faqs, breadcrumbName, products,
}: {
  slug: string;
  title: string;
  desc: string;
  faqs: BrandFaq[];
  breadcrumbName: string;
  products?: BrandProductForSchema[];
}) {
  const SITE = "https://ewaves.nl";
  const url = `${SITE}/${slug}`;
  const graph: unknown[] = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#collection`,
      name: title,
      url,
      description: desc,
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": `${url}#brand` },
    },
    {
      "@type": "Brand",
      "@id": `${url}#brand`,
      name: breadcrumbName,
      description: desc,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "E-crossers", item: `${SITE}/e-crossers` },
        { "@type": "ListItem", position: 3, name: breadcrumbName, item: url },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  if (products && products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      name: `${breadcrumbName} modellen bij EWaves`,
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE}/e-crossers/${p.slug}`,
        name: p.name,
      })),
    });
  }

  return {
    meta: [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: desc },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
    }],
  };
}

export async function loadBrandProducts(brand: string): Promise<BrandProductForSchema[]> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase
    .from("products")
    .select("slug,name,price")
    .eq("brand", brand)
    .eq("is_visible", true)
    .order("is_featured", { ascending: false })
    .order("price", { ascending: true })
    .limit(20);
  return data ?? [];
}



/** Brand route loader: schema list for head() plus full product rows for server-rendered cards. */
export async function loadBrandHubData(brand: string) {
  const [productList, products] = await Promise.all([loadBrandProducts(brand), fetchDbProducts(["e-crosser", "occasion"])]);
  return { productList, products };
}
