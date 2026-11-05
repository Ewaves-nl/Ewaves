import { createFileRoute, Link, notFound, redirect, useLoaderData, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { formatPrice, mapDbProduct, useDbProducts, type Product, type ColorVariant } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";
import { getProductImage, storageImg, storageSrcSet } from "@/lib/images";
import { truncateWords } from "@/lib/seo-text";
import { useCart, PLATE_FEE } from "@/lib/cart";
import { ShieldCheck, Truck, Wrench } from "lucide-react";
import { SignedImg } from "@/components/SignedImg";
import { trackEvent } from "@/lib/track";

// Price with always-visible cents, e.g. € 149,99 (formatPrice hides decimals for round amounts).
function formatPriceExact(n: number): string {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}

type Faq = { q: string; a: string };

function buildProductFaqs(p: Product): Faq[] {
  const brand = p.brand ?? "deze e-crosser";
  const priceTxt = typeof p.price === "number" && p.price > 0 ? formatPrice(p.price) : "neem contact op voor de actuele prijs";
  const homolog = p.street === "L1e"
    ? "Ja — dit model is als L1e (45 km/u) gehomologeerd en mag met kentekenplaat en AM-rijbewijs op de openbare weg."
    : p.street === "L3e"
      ? "Ja — dit model is in L3e uitvoering leverbaar voor de openbare weg, met motorrijbewijs en kenteken."
      : "Dit model is in basis offroad-only. Vraag EWaves of een L1e of L3e uitvoering beschikbaar is.";
  return [
    { q: `Wat kost de ${p.name}?`, a: `De ${p.name} kost bij EWaves ${priceTxt}. Levering rijklaar in NL, BE en DE.` },
    { q: `Mag de ${p.name} op de openbare weg?`, a: homolog },
    { q: `Wat is de actieradius van de ${p.name}?`, a: p.range ? `De opgegeven actieradius is ${p.range}. In de praktijk haal je 50–80% van die opgave afhankelijk van rijstijl en terrein.` : `De actieradius hangt af van rijstijl, terrein en accu-conditie. Neem contact op voor exacte cijfers per uitvoering.` },
    { q: `Wat is het vermogen van de ${p.name}?`, a: p.power ? `De ${p.name} heeft een vermogen van ${p.power}.` : `Vraag onze showroom naar de exacte vermogensspecificaties — deze verschillen per uitvoering.` },
    { q: `Krijg ik garantie op de ${p.name}?`, a: `Ja. EWaves levert fabrieksgarantie en regelt service en reparatie vanuit onze eigen werkplaats in Heemstede — geen gedoe met buitenlandse importeurs.` },
    { q: `Voor wie is de ${p.name} geschikt?`, a: p.category === "instap" ? `De ${p.name} is een instapmodel — geschikt voor beginnende riders en recreatief offroad gebruik.` : p.category === "high-end" ? `De ${p.name} is een high-end model voor ervaren riders die maximaal vermogen en prestaties zoeken.` : `De ${p.name} richt zich op gevorderde riders die meer willen dan een instapmodel maar geen pure race-machine zoeken.` },
    { q: `Kan ik de ${p.name} proefrijden?`, a: `Ja, op afspraak in onze showroom in Heemstede. Plan een testrit via ons contactformulier of WhatsApp.` },
    { q: `Levert EWaves ${brand} ook in België of Duitsland?`, a: `Ja. We bezorgen ${brand} modellen persoonlijk in heel Nederland, België en Duitsland. Levering wordt in overleg ingepland.` },
  ];
}

// 301-redirects for legacy product slugs. Preserves SEO juice from old URLs.
const SLUG_REDIRECTS: Record<string, string> = {
  "79bike-falcon-pro-l1e": "79bike-falcon-pro",
};

const BRAND_PAGES: Record<string, "/e-ride-pro" | "/sur-ron" | "/talaria" | "/79bike" | "/apexx"> = {
  "E-Ride Pro": "/e-ride-pro",
  "Sur-Ron": "/sur-ron",
  Talaria: "/talaria",
  "79Bike": "/79bike",
  Apexx: "/apexx",
};

export const Route = createFileRoute("/e-crossers/$slug")({
  beforeLoad: ({ params }) => {
    const target = SLUG_REDIRECTS[params.slug];
    if (target) {
      throw redirect({ to: "/e-crossers/$slug", params: { slug: target }, statusCode: 301 });
    }
  },
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("slug", params.slug)
      .eq("is_visible", true)
      .maybeSingle();
    if (!data) throw notFound();
    const { data: reviewsData } = await supabase
      .from("testimonials")
      .select("name,location,rating,quote,created_at")
      .eq("product_ref", params.slug)
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    const reviews = (reviewsData ?? []).filter((r) => typeof r.rating === "number" && r.quote);
    const brandSlug = String(data.brand ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let brandPosts: { slug: string; title: string }[] = [];
    if (brandSlug) {
      const { data: posts } = await supabase
        .from("blog_posts")
        .select("slug,title")
        .eq("is_published", true)
        .ilike("slug", `%${brandSlug}%`)
        .order("published_at", { ascending: false })
        .limit(3);
      brandPosts = posts ?? [];
    }
    return { product: mapDbProduct(data), reviews, brandPosts };
  },

  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const p = loaderData.product;
    const SITE_URL = "https://ewaves.nl";
    const url = `${SITE_URL}/e-crossers/${params.slug}`;
    const title = p.seoTitle || `${p.name} kopen — ${p.brand ?? "E-crosser"} | EWaves`;
    const ogImage = p.imageUrl ? storageImg(p.imageUrl, 1200) : "";
    const ldImages = Array.from(new Set([p.imageUrl, ...(p.gallery ?? [])].filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u)))).slice(0, 10);
    const desc = truncateWords(p.metaDescription || p.shortDescription || `${p.name} elektrische crossmotor bij EWaves. Direct uit voorraad, met garantie en service van dé #1 e-crosser dealer van Nederland.`, 158);
    const faqs = buildProductFaqs(p);
    const reviews = loaderData.reviews ?? [];
    const ratings = reviews.map((r) => r.rating as number);
    const ratingCount = ratings.length;
    const ratingValue = ratingCount > 0 ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratingCount) * 10) / 10 : 0;

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        ...(ogImage ? [{ property: "og:image", content: ogImage }, { name: "twitter:image", content: ogImage }] : []),
        { property: "product:brand", content: p.brand ?? "" },
        { property: "product:availability", content: p.status === "sold-out" ? "out of stock" : "in stock" },
        { property: "product:condition", content: "new" },
        { property: "product:price:amount", content: typeof p.price === "number" ? String(p.price) : "" },
        { property: "product:price:currency", content: "EUR" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Product",
                name: p.name,
                description: desc,
                ...(ldImages.length ? { image: ldImages } : {}),
                ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
                category: "Elektrische crossmotor",
                sku: p.sku || p.slug,
                itemCondition: p.productType === "occasion" || p.isOccasion ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
                additionalProperty: [
                  ...([["Vermogen", p.power], ["Accu", p.battery], ["Topsnelheid", p.topSpeed], ["Gewicht", p.weight]] as const)
                    .filter(([, v]) => !!v)
                    .map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
                  ...(p.specs ?? [])
                    .filter((s) => s?.label && s?.value)
                    .map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
                ],
                mpn: p.slug,
                offers: {
                  "@type": "Offer",
                  url,
                  priceCurrency: "EUR",
                  price: typeof p.price === "number" ? p.price : undefined,
                  priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
                  itemCondition: "https://schema.org/NewCondition",
                  availability:
                    p.status === "sold-out"
                      ? "https://schema.org/OutOfStock"
                      : "https://schema.org/InStock",
                  seller: { "@type": "Organization", name: "EWaves", url: SITE_URL },
                  hasMerchantReturnPolicy: {
                    "@type": "MerchantReturnPolicy",
                    applicableCountry: ["NL", "BE", "DE"],
                    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                    merchantReturnDays: 14,
                    returnMethod: "https://schema.org/ReturnByMail",
                    returnFees: "https://schema.org/FreeReturn",
                  },
                  shippingDetails: {
                    "@type": "OfferShippingDetails",
                    shippingRate: {
                      "@type": "MonetaryAmount",
                      value: "0",
                      currency: "EUR",
                    },
                    shippingDestination: [
                      { "@type": "DefinedRegion", addressCountry: "NL" },
                      { "@type": "DefinedRegion", addressCountry: "BE" },
                      { "@type": "DefinedRegion", addressCountry: "DE" },
                    ],
                    deliveryTime: {
                      "@type": "ShippingDeliveryTime",
                      handlingTime: {
                        "@type": "QuantitativeValue",
                        minValue: 0,
                        maxValue: 2,
                        unitCode: "DAY",
                      },
                      transitTime: {
                        "@type": "QuantitativeValue",
                        minValue: 1,
                        maxValue: 5,
                        unitCode: "DAY",
                      },
                    },
                  },
                },
                ...(ratingCount > 0
                  ? {
                      aggregateRating: {
                        "@type": "AggregateRating",
                        ratingValue,
                        reviewCount: ratingCount,
                        bestRating: 5,
                        worstRating: 1,
                      },
                      review: reviews.slice(0, 10).map((r) => ({
                        "@type": "Review",
                        author: { "@type": "Person", name: r.name },
                        reviewRating: {
                          "@type": "Rating",
                          ratingValue: r.rating,
                          bestRating: 5,
                          worstRating: 1,
                        },
                        reviewBody: r.quote,
                        ...(r.created_at ? { datePublished: new Date(r.created_at).toISOString().slice(0, 10) } : {}),
                      })),
                    }
                  : {}),
              },

              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  { "@type": "ListItem", position: 2, name: "E-crossers", item: `${SITE_URL}/e-crossers` },
                  { "@type": "ListItem", position: 3, name: p.name, item: url },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: faqs.map((f: Faq) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <Layout>
      <div className="py-40 text-center">
        <h1 className="font-display text-4xl">Product niet gevonden</h1>
        <Link to="/e-crossers" className="mt-6 inline-block text-brand">
          ← Bekijk alle modellen
        </Link>
      </div>
    </Layout>
  ),
  errorComponent: () => (
    <Layout>
      <div className="py-40 text-center text-foreground/60">Er ging iets mis.</div>
    </Layout>
  ),
  component: ProductDetail,
});

function ProductDetail() {
  const { product, brandPosts } = Route.useLoaderData();
  const parentData = useLoaderData({ from: "/e-crossers" });
  const dbList = useDbProducts("e-crosser", parentData?.products);
  const brandPage = BRAND_PAGES[product.brand];
  const { add } = useCart();
  const navigate = useNavigate();
  const [notify, setNotify] = useState(false);

  const colors: ColorVariant[] = product.colors ?? [];
  const [colorIdx, setColorIdx] = useState(0);
  const color = colors[colorIdx] ?? null;
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const supportsPlate = product.supportsPlate ?? (product.street === "L1e" || product.street === "L3e");
  const [withPlate, setWithPlate] = useState<boolean>(supportsPlate);
  const [fulfillment, setFulfillment] = useState<"deliver" | "pickup">("deliver");
  useEffect(() => { setColorIdx(0); setActiveIdx(0); setWithPlate(supportsPlate); setFulfillment("deliver"); }, [product.slug, supportsPlate]);
  useEffect(() => { setActiveIdx(0); }, [colorIdx]);
  useEffect(() => { trackEvent("product_view", { product_slug: product.slug, value: product.price }); }, [product.slug, product.price]);

  const productsList = dbList ?? [];
  const related = productsList
    .filter((p) => p.slug !== product.slug && (p.brand === product.brand || p.category === product.category))
    .slice(0, 3);

  const soldOut = product.status === "sold-out";
  const fallbackImg = getProductImage(product.slug, product.brand);
  const hasColors = colors.length > 0;

  const colorImages = [
    ...(Array.isArray(color?.images) ? color.images : []),
    ...(color?.image ? [color.image] : []),
  ].filter((u, i, arr): u is string => Boolean(u) && arr.indexOf(u) === i);
  const baseImages = product.gallery && product.gallery.length > 0
    ? product.gallery
    : (product.imageUrl ? [product.imageUrl] : []);
  let images: string[];
  if (hasColors && colorImages.length > 0) {
    images = colorImages;
  } else {
    images = baseImages.length > 0 ? baseImages : (fallbackImg ? [fallbackImg] : []);
  }
  const heroImg = images[activeIdx] ?? images[0] ?? fallbackImg;
  const thumbs = images.slice(0, 6);

  const baseSpecs: [string, string][] = [
    ["Merk", String(product.brand)],
    ["Categorie", product.category],
    ...(product.street ? [["Type", String(product.street)] as [string, string]] : []),
    ...(product.power ? [["Vermogen", product.power] as [string, string]] : []),
    ...(product.topSpeed ? [["Topsnelheid", product.topSpeed] as [string, string]] : []),
    ...(product.range ? [["Actieradius", product.range] as [string, string]] : []),
    ...(product.weight ? [["Gewicht", product.weight] as [string, string]] : []),
    ...(product.battery ? [["Accu", product.battery] as [string, string]] : []),
  ];
  const extraSpecs: [string, string][] = (product.specs ?? []).map((s: { label: string; value: string }) => [s.label, s.value]);
  const specs = useMemo(() => [...baseSpecs, ...extraSpecs], [product]);

  return (
    <Layout>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-16">
          <nav className="text-xs uppercase tracking-wider text-foreground/50 mb-8">
            <Link to="/" className="hover:text-brand">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/e-crossers" className="hover:text-brand">E-Crossers</Link>
            <span className="mx-2">/</span>
            {BRAND_PAGES[product.brand] ? (
              <Link to={BRAND_PAGES[product.brand]} className="text-foreground/80 hover:text-brand">{product.brand}</Link>
            ) : (
              <span className="text-foreground/80">{product.brand}</span>
            )}
          </nav>

          <div className="grid lg:grid-cols-5 gap-10 lg:gap-14">
            <div className="lg:col-span-3 space-y-4">
              <button
                type="button"
                onClick={() => setLightbox(activeIdx)}
                className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface border border-border cursor-zoom-in group"
                aria-label="Bekijk afbeelding op groot formaat"
              >
                <SignedImg
                  src={storageImg(heroImg, 800)}
                  srcSet={storageSrcSet(heroImg)}
                  sizes="(min-width:1024px) 60vw, 100vw"
                  width={1200}
                  height={900}
                  alt={`${product.name} – elektrische crossmotor van ${product.brand}`}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className={`absolute inset-0 size-full ${hasColors ? "object-contain p-6" : "object-cover"} transition-transform duration-500 ease-out group-hover:scale-[1.02]`}
                />
                {hasColors && color && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-background/80 backdrop-blur px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-foreground/70 border border-border">
                    Kleur: <span className="text-foreground font-semibold">{color.label}</span>
                  </div>
                )}
              </button>
              {thumbs.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {thumbs.map((src: string, i: number) => {
                    const active = i === activeIdx;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        className={`relative aspect-square overflow-hidden rounded-xl bg-surface border-2 transition-all ${active ? "border-brand" : "border-border hover:border-foreground/40"}`}
                        aria-label={`Toon afbeelding ${i + 1}`}
                        aria-pressed={active}
                      >
                        <SignedImg src={storageImg(src, 240)} srcSet={storageSrcSet(src, [120, 240])} sizes="120px" width={120} height={120} alt={`${product.name} – foto ${i + 1}`} loading="lazy" decoding="async"
                          className={`absolute inset-0 size-full ${hasColors ? "object-contain p-2" : "object-cover"}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>


            <div className="lg:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-brand mb-3">
                {product.brand}
              </div>
              <h1 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
                {product.name}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {product.oldPrice && (
                  <span className="text-foreground/40 line-through text-lg">
                    {formatPrice(product.oldPrice)}
                  </span>
                )}
                <span className="font-display text-3xl font-semibold">
                  {supportsPlate && withPlate
                    ? (Number.isInteger(product.price + PLATE_FEE) ? formatPrice(product.price + PLATE_FEE) : formatPriceExact(product.price + PLATE_FEE))
                    : formatPrice(product.price)}
                </span>
                {product.badge && (
                  <span className="text-xs uppercase tracking-wider bg-brand text-brand-foreground rounded-full px-3 py-1 font-semibold">
                    {product.badge}
                  </span>
                )}
              </div>
              {supportsPlate && withPlate && (
                <div className="mt-1.5 text-xs text-foreground/60">
                  Incl. {formatPriceExact(PLATE_FEE)} kenteken & registratie (motor {formatPrice(product.price)})
                </div>
              )}

              {!soldOut && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Op voorraad in Heemstede · Vandaag te bekijken
                </div>
              )}

              <p className="mt-6 text-foreground/70 leading-relaxed">
                {product.shortDescription}
              </p>

              {hasColors && color && (
                <div className="mt-8">
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-xs uppercase tracking-[0.25em] text-foreground/50">Kleur</span>
                    <span className="text-sm text-foreground/80 font-medium">{color.label}</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((c, idx) => {
                      const active = idx === colorIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setColorIdx(idx)}
                          aria-label={c.label}
                          aria-pressed={active}
                          className={`relative size-11 rounded-full border-2 transition-all ${active ? "border-foreground scale-110" : "border-border hover:border-foreground/60"}`}
                          style={{ backgroundColor: c.swatch }}
                        >
                          {active && <span className="absolute inset-0 rounded-full ring-2 ring-offset-2 ring-offset-background ring-brand" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-5">
                {supportsPlate && (
                <div>
                  <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-3">Kenteken</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { v: true, label: "Mét kenteken", sub: `+ ${formatPriceExact(PLATE_FEE)} · Direct rijklaar` },
                      { v: false, label: "Zonder kenteken", sub: "Zelfstandig regelen" },
                    ].map((o) => {
                      const active = withPlate === o.v;
                      return (
                        <button
                          key={String(o.v)}
                          type="button"
                          onClick={() => setWithPlate(o.v)}
                          className={`text-left rounded-2xl border-2 p-3 transition ${active ? "border-brand bg-brand/5" : "border-border hover:border-foreground/40"}`}
                          aria-pressed={active}
                        >
                          <div className="text-sm font-semibold">{o.label}</div>
                          <div className="text-[11px] text-foreground/60">{o.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                )}
                <div>
                  <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-3">Aflevering</div>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { v: "deliver" as const, label: "Bezorgen", sub: "NL · BE · DE" },
                      { v: "pickup" as const, label: "Ophalen", sub: "In onze showroom" },
                    ]).map((o) => {
                      const active = fulfillment === o.v;
                      return (
                        <button
                          key={o.v}
                          type="button"
                          onClick={() => setFulfillment(o.v)}
                          className={`text-left rounded-2xl border-2 p-3 transition ${active ? "border-brand bg-brand/5" : "border-border hover:border-foreground/40"}`}
                          aria-pressed={active}
                        >
                          <div className="text-sm font-semibold">{o.label}</div>
                          <div className="text-[11px] text-foreground/60">{o.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {soldOut ? (
                  <>
                    <button
                      onClick={() => setNotify(true)}
                      className="inline-flex items-center px-7 py-4 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
                    >
                      {notify ? "Bedankt — we mailen je ✓" : "Houd mij op de hoogte"}
                    </button>
                    <Link to="/contact" className="inline-flex items-center px-7 py-4 rounded-full border border-border hover:border-brand transition font-medium">
                      Vraag beschikbaarheid
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { add(product.slug, 1, { colorId: color?.id, colorLabel: color?.label, withPlate: supportsPlate ? withPlate : undefined, fulfillment }); navigate({ to: "/winkelwagen" }); }}
                      className="inline-flex items-center px-7 py-4 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
                    >
                      In winkelwagen
                    </button>
                    <Link to="/contact" className="inline-flex items-center px-7 py-4 rounded-full border border-border hover:border-brand transition font-medium">
                      Plan proefrit
                    </Link>
                  </>
                )}
              </div>

              <ul className="mt-8 space-y-3 text-sm">
                {[
                  { icon: ShieldCheck, label: "Fabrieksgarantie — geregeld via EWaves" },
                  { icon: Wrench, label: "Service & onderhoud in eigen werkplaats Heemstede" },
                  { icon: Truck, label: "Persoonlijke bezorging in NL · BE · DE" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-foreground/80">
                    <Icon className="size-4 text-brand" /> {label}
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-2xl border border-border bg-surface/60 p-4 text-xs text-foreground/70 space-y-1.5">
                <div className="font-semibold text-foreground/90 text-sm mb-1">Geen risico bij EWaves</div>
                <div>✓ 14 dagen bedenktijd — niet goed, geld terug</div>
                <div>✓ 4.8/5 klantenoordeel · 100+ tevreden riders</div>
                <div>✓ Vragen? Bel of WhatsApp direct met een monteur</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {product.longDescription && (
        <section className="py-16 lg:py-20 bg-background border-b border-border">
          <div className="mx-auto max-w-4xl px-6 lg:px-10">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-6">Over dit model</h2>
            <div className="prose prose-invert max-w-none text-foreground/80 leading-relaxed whitespace-pre-line">
              {product.longDescription}
            </div>
          </div>
        </section>
      )}

      <section className="py-20 lg:py-24 bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-8">Specificaties</h2>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-2xl overflow-hidden">
            {specs.map(([k, v]) => (
              <div key={k} className="bg-background p-6">
                <dt className="text-xs uppercase tracking-wider text-foreground/50">{k}</dt>
                <dd className="mt-2 font-display text-lg capitalize">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ProductFaqSection product={product} />



      {related.length > 0 && (
        <section className="py-20 lg:py-24 bg-background">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <h2 className="font-display text-2xl lg:text-3xl font-semibold">Gerelateerde modellen</h2>
              <Link to="/e-crossers" className="text-sm text-foreground/70 hover:text-brand">Alle modellen →</Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
            {brandPage && (
              <div className="mt-8">
                <Link to={brandPage} className="text-sm font-semibold text-brand hover:underline">Alle {product.brand} modellen →</Link>
              </div>
            )}
            {brandPosts.length > 0 && (
              <div className="mt-12">
                <h3 className="font-display text-xl font-semibold mb-4">Lees meer over {product.brand}</h3>
                <ul className="space-y-2">
                  {brandPosts.map((b) => (
                    <li key={b.slug}>
                      <Link to="/blog/$slug" params={{ slug: b.slug }} className="text-foreground/80 hover:text-brand">{b.title} →</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {lightbox !== null && images.length > 0 && (
        <div
          className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightbox(null); }}
            className="absolute top-4 right-4 size-10 rounded-full border border-border bg-background/80 hover:bg-background grid place-items-center text-foreground"
            aria-label="Sluit"
          >
            ✕
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setLightbox((i) => ((i ?? 0) - 1 + images.length) % images.length); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 size-12 rounded-full border border-border bg-background/80 hover:bg-background grid place-items-center text-2xl"
                aria-label="Vorige"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setLightbox((i) => ((i ?? 0) + 1) % images.length); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 size-12 rounded-full border border-border bg-background/80 hover:bg-background grid place-items-center text-2xl"
                aria-label="Volgende"
              >
                ›
              </button>
            </>
          )}
          <SignedImg
            src={images[lightbox]}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />
          {images.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-foreground/60">
              {lightbox + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}

function ProductFaqSection({ product }: { product: Product }) {
  const faqs = useMemo(() => buildProductFaqs(product), [product]);
  return (
    <section className="py-20 lg:py-24 bg-background border-b border-border">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">FAQ</p>
        <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-8">Veelgestelde vragen over de {product.name}</h2>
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
  );
}

