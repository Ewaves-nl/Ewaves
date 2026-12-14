import { Link, useLoaderData } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "./EcPageHero";
import { SectionHead } from "./EcSection";
import { DetailFaq } from "./ProductDetailKit";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { fetchDbProducts, useDbProducts, type Brand, type Product } from "@/lib/products";
import { ArrowRight, ArrowUpRight, ShieldCheck, Wrench, Truck, MapPin, BatteryCharging, Gauge } from "lucide-react";
import type { ReactNode } from "react";
import { EcPhoto, EcProductShot, EcTextBlocks, EcVideo } from "./EcMedia";
import { BRAND_VIDEOS, brandGallery, pickFlagship } from "@/lib/brand-media";
import { videoObjects } from "@/lib/video-schema";
import { brandAnswer, brandPriceFaq } from "@/content/answer-blocks";
import { formatPrice } from "@/lib/products";
import { registrationLabel } from "@/lib/registration";
import { PLATE_FEE } from "@/lib/cart";

const PLATE_FEE_LABEL = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(PLATE_FEE);

/** Brand FAQ with the price question first, built from the same model prices in head() and on the page. */
function withPriceFaq(faqs: BrandFaq[], brand: string, models: { name: string; price?: number | null }[]): BrandFaq[] {
  const priceFaq = brandPriceFaq(brand, models.map((m) => ({ name: m.name, price: Number(m.price ?? 0) })), PLATE_FEE_LABEL);
  return priceFaq ? [priceFaq, ...faqs] : faqs;
}

export type BrandPost = { slug: string; title: string };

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
  /** Former slogan, shown under the keyword H1. */
  tagline?: string;
  intro: string;
  about: ReactNode;
  extendedSections?: ReactNode;
  highlights: { icon: "battery" | "gauge" | "shield" | "wrench" | "truck" | "map"; label: string; value: string }[];
  bullets: string[];
  faqs: BrandFaq[];
  relatedLinks: { label: string; to: string }[];
  spotlight?: BrandSpotlight;
  showPromotionalClaims?: boolean;
  /** Help block at the bottom; defaults to showPromotionalClaims. */
  showHelp?: boolean;
  /** Extra sections directly after the model grid (e.g. a model comparison from product data). */
  afterModels?: ReactNode;
  /** Model/plate/price table after the model grid; off when the page has its own comparison table. */
  showPriceTable?: boolean;
  /** Brand blog tiles under "Verder lezen"; off when the page already lists its blogs. */
  showBlogLinks?: boolean;
};


const ICONS = {
  battery: BatteryCharging,
  gauge: Gauge,
  shield: ShieldCheck,
  wrench: Wrench,
  truck: Truck,
  map: MapPin,
};

export function BrandHub({ brand, eyebrow, title, tagline, intro, about, extendedSections, highlights, bullets, faqs, relatedLinks, spotlight, showPromotionalClaims = true, showHelp = showPromotionalClaims, afterModels, showPriceTable = true, showBlogLinks = true }: BrandHubProps) {
  const loaderData = useLoaderData({ strict: false }) as { products?: Product[]; posts?: BrandPost[] } | undefined;
  const posts = showBlogLinks ? loaderData?.posts ?? [] : [];
  const products = useDbProducts(["e-crosser", "occasion"], loaderData?.products) ?? [];
  const brandProducts = products.filter((p) => String(p.brand).toLowerCase() === brand.toLowerCase());
  // New models only: same set as the schema list in head(), so answer, table and FAQ show the same prices.
  const newModels = brandProducts.filter((p) => !p.isOccasion && p.productType !== "occasion");
  const allFaqs = withPriceFaq(faqs, brand, newModels);
  const flagship = pickFlagship(products, brand);
  const videos = BRAND_VIDEOS[brand.toLowerCase()] ?? [];
  const gallery = brandGallery(products, brand, 10);
  // About block: videos first, topped up with gallery photos to four tiles; the strip below uses the next photos.
  const aboutPhotos = gallery.slice(0, Math.max(0, (videos.length ? 2 : 4) - videos.length));
  const stripPhotos = gallery.slice(aboutPhotos.length, aboutPhotos.length + 4);

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-brand">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "E-crossers", to: "/e-crossers" }, { label: brand }]}
          eyebrow={eyebrow}
          title={title}
          accent={title.includes(brand) ? brand : undefined}
          tagline={tagline}
          intro={brandAnswer(brand, newModels)}
          media={flagship ? <EcProductShot product={flagship} eager /> : undefined}
        >
          <div className="home-hero-actions">
            {brandProducts.length > 0 && <a href="#modellen" className="ec-action"><span>Bekijk modellen <ArrowRight aria-hidden="true" /></span></a>}
            <Link to="/contact" className="ec-action ec-outline"><span>Persoonlijk advies</span></Link>
          </div>
        </EcPageHero>

        <section className="ec-container pt-8">
          <div className="ec-stat-grid is-row">
            {highlights.map((h) => {
              const Icon = ICONS[h.icon];
              return (
                <div key={h.label} className="ec-stat">
                  <Icon aria-hidden="true" />
                  <div className="min-w-0"><small>{h.label}</small><b>{h.value}</b></div>
                </div>
              );
            })}
          </div>
        </section>

        {brandProducts.length > 0 && (
          <section id="modellen" className="ec-section ec-brand-models scroll-mt-28">
            <div className="ec-container">
              <SectionHead
                eyebrow="Modellen"
                title={`${brand} modellen bij EWaves`}
                accent={brand}
                action={<Link to="/e-crossers" search={{ brand }} className="ec-more">Alle {brand} modellen <ArrowRight aria-hidden="true" /></Link>}
              />
              <div className="ec-model-grid">
                {brandProducts.map((p) => <ECrosserModelCard key={p.slug} product={p} />)}
              </div>
            </div>
          </section>
        )}

        {showPriceTable && newModels.length > 0 && (
          <section className="ec-section" aria-labelledby="merk-prijzen">
            <div className="ec-container">
              <SectionHead id="merk-prijzen" eyebrow="Prijzen" title={`${brand} prijzen en kenteken`} accent="prijzen" intro={`De actuele ${brand}-modellen in ons aanbod met kentekenklasse en prijs (incl. BTW).`} />
              <div className="ec-table-wrap">
                <table className="ec-table">
                  <thead><tr><th scope="col">Model</th><th scope="col">Kenteken</th><th scope="col">Prijs</th></tr></thead>
                  <tbody>
                    {[...newModels].sort((a, b) => a.price - b.price).map((p) => (
                      <tr key={p.slug}>
                        <td><Link to="/e-crossers/$slug" params={{ slug: p.slug }}>{p.name}</Link></td>
                        <td>{registrationLabel(p) ?? (String(p.street ?? "").toLowerCase() === "offroad" ? "Offroad (geen kenteken)" : "Op aanvraag")}</td>
                        <td className="is-price">{formatPrice(p.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {afterModels}

        {spotlight && (
          <section className="ec-container pt-4">
            <div className="ec-panel is-accent lg:!p-12">
              <p className="ec-eyebrow">{spotlight.eyebrow}</p>
              <h2 className="text-[30px] lg:text-[44px] leading-[1.08]">{spotlight.title}</h2>
              <p className="!text-[17px] max-w-2xl">{spotlight.subtitle}</p>
              <ul className="ec-list cols-2 max-w-3xl">
                {spotlight.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
              <div className="ec-panel-actions">
                <Link to={spotlight.primaryCta.to} className="ec-action">
                  <span>{spotlight.primaryCta.label} <ArrowRight aria-hidden="true" /></span>
                </Link>
                {spotlight.secondaryCta && (
                  <Link to={spotlight.secondaryCta.to} className="ec-action ec-outline">
                    <span>{spotlight.secondaryCta.label}</span>
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="ec-section is-band mt-16">
          <div className="ec-container">
            <div className={`ec-split is-top${videos.length || aboutPhotos.length ? "" : " is-single"}`}>
              <div className="min-w-0">
                <p className="ec-eyebrow">Over {brand}</p>
                <div className="prose ec-readable mt-4">
                  <p>{intro}</p>
                  {about}
                </div>
                <ul className="ec-list cols-2 mt-8">
                  {bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
              {(videos.length > 0 || aboutPhotos.length > 0) && (
                <div className={`ec-media-grid${videos.length + aboutPhotos.length === 1 ? " is-single" : ""}`}>
                  {videos.slice(0, 2).map((v) => <EcVideo key={v.src} src={v.src} label={v.label} />)}
                  {aboutPhotos.map((src, i) => <EcPhoto key={src} src={src} alt={`${brand} e-crosser foto ${i + 1}`} />)}
                </div>
              )}
            </div>
          </div>
        </section>

        {extendedSections && (
          <section className="ec-section">
            <div className="ec-container">
              <EcTextBlocks>{extendedSections}</EcTextBlocks>
            </div>
          </section>
        )}

        {stripPhotos.length >= 3 && (
          <div className="ec-container">
            <div className="ec-photo-strip">
              {stripPhotos.map((src, i) => <EcPhoto key={src} src={src} alt={`${brand} in detail ${i + 1}`} />)}
            </div>
          </div>
        )}

        {showPromotionalClaims && brand.toLowerCase() !== "79bike" && (
          <div className="ec-container">
            <section className="ec-help">
              <div>
                <p className="ec-eyebrow">Ook interessant</p>
                <h2 className="mt-3">Zoek je vergelijkbare specs voor minder geld?</h2>
                <p>
                  De <strong>79Bike Falcon Pro</strong> levert 10 kW, 72V/35Ah LG-accu en L1e-kenteken, vaak voordeliger dan een vergelijkbare {brand}. Bij ons het meest verkochte model van 2026.
                </p>
              </div>
              <div className="ec-help-actions">
                <Link to="/e-crossers/$slug" params={{ slug: "79bike-falcon-pro" }} className="ec-action">
                  <span>Bekijk Falcon Pro <ArrowRight aria-hidden="true" /></span>
                </Link>
              </div>
            </section>
          </div>
        )}

        <section className="ec-section mt-16">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="FAQ" title={`Veelgestelde vragen over ${brand}`} accent={brand} />
            <DetailFaq faqs={allFaqs} />
          </div>
        </section>

        <section className="ec-section is-band">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="Meer over e-crossers" title="Verder lezen" accent="lezen" />
            <div className="ec-card-grid cols-3">
              {relatedLinks.map((l) => (
                <a key={l.to} href={l.to} className="ec-link-tile">
                  <h3 className="!text-[16px]">{l.label}</h3>
                  <ArrowRight aria-hidden="true" />
                </a>
              ))}
              {posts.map((b) => (
                <Link key={b.slug} to="/blog/$slug" params={{ slug: b.slug }} className="ec-link-tile">
                  <h3 className="!text-[16px]">{b.title}</h3>
                  <ArrowRight aria-hidden="true" />
                </Link>
              ))}
            </div>

            {showHelp && <section className="ec-help">
              <div><p className="ec-eyebrow">Persoonlijk advies · Heemstede</p><h2 className="mt-3">Twijfel je tussen modellen?</h2><p>Bel, mail of WhatsApp voor eerlijk advies over {brand}, of plan een proefrit op afspraak.</p></div>
              <div className="ec-help-actions">
                <Link to="/contact" className="ec-action"><span>Persoonlijk advies <ArrowUpRight aria-hidden="true" /></span></Link>
                <Link to="/vergelijken" className="ec-compare">Bekijk de vergelijkingsgids →</Link>
              </div>
            </section>}
          </div>
        </section>
      </div>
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
  faqs = withPriceFaq(faqs, breadcrumbName, products ?? []);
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

  // Only the videos BrandHub renders (first two of the brand's videos).
  graph.push(...videoObjects((BRAND_VIDEOS[breadcrumbName.toLowerCase()] ?? []).slice(0, 2).map((v) => v.src)));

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
    .eq("product_type", "e-crosser")
    .eq("is_visible", true)
    .order("is_featured", { ascending: false })
    .order("price", { ascending: true })
    .limit(20);
  return data ?? [];
}



/** Brand route loader: schema list for head() plus full product rows for server-rendered cards. */
export async function loadBrandHubData(brand: string) {
  const [productList, products, posts] = await Promise.all([loadBrandProducts(brand), fetchDbProducts(["e-crosser", "occasion"]), loadBrandPosts(brand)]);
  return { productList, products, posts };
}

/** Published blog articles about the brand (slug contains the brand slug), newest first. */
async function loadBrandPosts(brand: string): Promise<BrandPost[]> {
  const { supabase } = await import("@/integrations/supabase/client");
  const key = brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const { data } = await supabase
    .from("blog_posts")
    .select("slug,title")
    .eq("is_published", true)
    .ilike("slug", `%${key}%`)
    .order("published_at", { ascending: false })
    .limit(6);
  return data ?? [];
}
