import { cutoutOgImage } from "@/lib/cutout";
import { createFileRoute, Link, notFound, redirect, useLoaderData, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { formatPrice, mapDbProduct, useDbProducts, type Product, type ColorVariant } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";
import { getProductImage, storageImg } from "@/lib/images";
import { truncateWords } from "@/lib/seo-text";
import { getRegistration, registrationLabel, roadLegalAnswer } from "@/lib/registration";
import { useCart, PLATE_FEE } from "@/lib/cart";
import { RESERVATION_DEPOSIT } from "@/lib/reservation";
import { instalmentOptions, INSTALMENTS_MAX } from "@/lib/financing";
import { PRODUCT_SLUG_REDIRECTS, isBikeType } from "@/lib/product-url";
import { productTypeForSlug } from "@/lib/product-url.functions";
import { OCCASION_NEW_MODEL, PRODUCT_EXTRAS, PRODUCT_INTROS, fillIntro, occasionIntro } from "@/content/product-intros";
import { productSeo } from "@/content/product-seo";
import { ArrowUpRight, BatteryCharging, Bell, CalendarDays, Check, Gauge, MessageCircle, RotateCcw, ShieldCheck, ShoppingCart, Weight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { OccasionModelCard } from "@/components/site/OccasionModelCard";
import { DetailBuyBar, DetailFaq, DetailGallery, DetailHelp, DetailKeySpecs, DetailOption, DetailOptionGroup, DetailSection, DetailSpecTable, DetailUsps, type DetailBadge } from "@/components/site/ProductDetailKit";
import { occasionSpecs, sortOccasions } from "@/lib/occasion-display";
import { useSiteContent } from "@/lib/site-content";
import { trackEvent } from "@/lib/track";
import { MOTOR_DELIVERY_LINE, PLATE_PAGE, VISIT_LINE, brandPage as brandPageFor, comparisonsFor, motorReturnPolicy } from "@/lib/business-facts";

// Price with always-visible cents, e.g. € 149,99 (formatPrice hides decimals for round amounts).
function formatPriceExact(n: number): string {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}

type Faq = { q: string; a: string };

function buildProductFaqs(p: Product): Faq[] {
  const brand = p.brand ?? "deze e-crosser";
  const priceTxt = typeof p.price === "number" && p.price > 0 ? formatPrice(p.price) : "neem contact op voor de actuele prijs";
  // Same data as the plate badge and title, so FAQ text, page and JSON-LD always agree.
  const homolog = roadLegalAnswer(p);
  return [
    { q: `Wat kost de ${p.name}?`, a: `De ${p.name} kost bij EWaves ${priceTxt}. ${MOTOR_DELIVERY_LINE}.` },
    { q: `Mag de ${p.name} op de openbare weg?`, a: homolog },
    { q: `Wat is de actieradius van de ${p.name}?`, a: p.range ? `De opgegeven actieradius is ${p.range}. In de praktijk haal je minder dan de fabrieksopgave; hoeveel hangt af van rijstijl, gewicht, temperatuur en terrein.` : `De actieradius hangt af van rijstijl, terrein en accu-conditie. Neem contact op voor exacte cijfers per uitvoering.` },
    { q: `Wat is het vermogen van de ${p.name}?`, a: p.power ? `De ${p.name} heeft een vermogen van ${p.power}.` : `Vraag onze showroom naar de exacte vermogensspecificaties, deze verschillen per uitvoering.` },
    { q: `Krijg ik garantie op de ${p.name}?`, a: `Ja. EWaves levert fabrieksgarantie en regelt service en reparatie vanuit onze eigen werkplaats in Heemstede, geen gedoe met buitenlandse importeurs.` },
    { q: `Voor wie is de ${p.name} geschikt?`, a: p.category === "instap" ? `De ${p.name} is een instapmodel, geschikt voor beginnende rijders en recreatief offroad gebruik.` : p.category === "high-end" ? `De ${p.name} is een high-end model voor ervaren rijders die maximaal vermogen en prestaties zoeken.` : `De ${p.name} richt zich op gevorderde rijders die meer willen dan een instapmodel maar geen pure race-machine zoeken.` },
    { q: `Kan ik de ${p.name} proefrijden?`, a: `Ja, in onze showroom in Heemstede. ${VISIT_LINE}` },
    { q: `Levert EWaves ${brand} ook in België of Duitsland?`, a: `Ja. ${MOTOR_DELIVERY_LINE}. Ophalen in onze showroom in Heemstede kan ook, op afspraak.` },
    ...(PRODUCT_EXTRAS[p.slug]?.faqs ?? []),
  ];
}


export const Route = createFileRoute("/e-crossers/$slug")({
  beforeLoad: ({ params }) => {
    const target = PRODUCT_SLUG_REDIRECTS[params.slug];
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
    if (!data) {
      // Offline parts keep their redirect too, so old /e-crossers URLs never point at the wrong section.
      const { productType } = await productTypeForSlug({ data: { slug: params.slug } });
      if (productType && !isBikeType(productType)) {
        throw redirect({ to: "/onderdeel/$slug", params: { slug: params.slug }, statusCode: 301 });
      }
      throw notFound();
    }
    // Parts and accessories only live under /onderdeel/<slug> (server-side 301).
    if (!isBikeType(data.product_type)) {
      throw redirect({ to: "/onderdeel/$slug", params: { slug: params.slug }, statusCode: 301 });
    }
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
    return { product: mapDbProduct(data), brandPosts };
  },

  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const p = loaderData.product;
    const SITE_URL = "https://ewaves.nl";
    const url = `${SITE_URL}/e-crossers/${params.slug}`;
    // Reviewable snippet from src/content/product-seo.ts wins over the product's own SEO fields.
    const seo = productSeo(p.slug, formatPrice(p.price), p.stock != null && p.stock > 0);
    const title = seo.title || p.seoTitle || `${p.name} kopen | ${p.brand ?? "E-crosser"} | EWaves`;
    const ogImage = p.imageUrl ? (cutoutOgImage(p.imageUrl) ?? storageImg(p.imageUrl, 1200)) : "";
    const ldImages = Array.from(new Set([p.imageUrl, ...(p.gallery ?? [])].filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u)))).slice(0, 10);
    const desc = truncateWords(seo.description || p.metaDescription || p.shortDescription || `${p.name} elektrische crossmotor bij EWaves. Uit voorraad of op bestelling, met garantie en service van EWaves in Heemstede.`, 158);
    const faqs = buildProductFaqs(p);
    const isUsed = p.productType === "occasion" || !!p.isOccasion;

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
        { property: "product:condition", content: isUsed ? "used" : "new" },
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
                // Occasions get their own name so they are not identical to the new model.
                name: isUsed && !/occasion/i.test(p.name) ? `${p.name} (occasion)` : p.name,
                description: desc,
                ...(ldImages.length ? { image: ldImages } : {}),
                ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
                category: "Elektrische crossmotor",
                sku: p.sku || p.slug,
                itemCondition: isUsed ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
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
                  itemCondition: isUsed ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
                  availability:
                    p.status === "sold-out"
                      ? "https://schema.org/OutOfStock"
                      : "https://schema.org/InStock",
                  seller: { "@type": "Organization", name: "EWaves", url: SITE_URL },
                  // Motorcycles: statutory 14-day withdrawal only; delivery costs are agreed per order, so no shippingDetails.
                  hasMerchantReturnPolicy: motorReturnPolicy(),
                },
                // No aggregateRating/review: the site only shows shop reviews from Google, which may not be marked up on a product.
              },

              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  isUsed
                    ? { "@type": "ListItem", position: 2, name: "Occasions", item: `${SITE_URL}/occasions` }
                    : { "@type": "ListItem", position: 2, name: "E-crossers", item: `${SITE_URL}/e-crossers` },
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
    <EcMessagePage
      eyebrow="E-crossers"
      title="Product niet gevonden"
      accent="niet gevonden"
      actions={<Link to="/e-crossers" className="ec-action"><span>← Bekijk alle modellen</span></Link>}
    />
  ),
  errorComponent: () => (
    <EcMessagePage
      eyebrow="E-crossers"
      title="Er ging iets mis"
      accent="mis"
      alert
      text="Er ging iets mis."
      actions={<Link to="/e-crossers" className="ec-action"><span>← Bekijk alle modellen</span></Link>}
    />
  ),
  component: ProductDetail,
});

function ProductDetail() {
  const { product, brandPosts } = Route.useLoaderData();
  const isOccasion = product.productType === "occasion" || !!product.isOccasion;
  const parentData = useLoaderData({ from: "/e-crossers" });
  // Occasions need the occasion list, so they fetch their own; new models reuse the overview loader data.
  const newList = useDbProducts("e-crosser", isOccasion ? undefined : parentData?.products);
  const occasionList = useDbProducts(["e-crosser", "occasion"]);
  const brandPage = brandPageFor(product.brand);
  const comparisons = comparisonsFor(product.brand);
  const { add } = useCart();
  const navigate = useNavigate();
  const { company } = useSiteContent();
  const waBase = `https://wa.me/${company.whatsapp.replace(/\D/g, "")}`;
  const wa = `${waBase}?text=${encodeURIComponent(`Hoi EWaves, ik heb een vraag over de ${product.name}: `)}`;
  const buyRef = useRef<HTMLDivElement>(null);
  const [notify, setNotify] = useState(false);

  const colors: ColorVariant[] = product.colors ?? [];
  const [colorIdx, setColorIdx] = useState(0);
  const color = colors[colorIdx] ?? null;
  const [activeIdx, setActiveIdx] = useState(0);
  const plate = registrationLabel(product);
  const reg = getRegistration(product);
  const plateFact = reg.classes.length === 2 ? "L1e of L3e (keuze bij bestelling)" : reg.classes[0] ?? (reg.offroad ? "Offroad (geen kenteken)" : "Op aanvraag, neem contact op");
  const supportsPlate = product.supportsPlate ?? !!plate;
  // Starts without plate so the shown price matches the list price in structured data and Google results.
  const [withPlate, setWithPlate] = useState<boolean>(false);
  const [fulfillment, setFulfillment] = useState<"deliver" | "pickup">("deliver");
  useEffect(() => { setColorIdx(0); setActiveIdx(0); setWithPlate(false); setFulfillment("deliver"); }, [product.slug, supportsPlate]);
  useEffect(() => { setActiveIdx(0); }, [colorIdx]);
  useEffect(() => { trackEvent("product_view", { product_slug: product.slug, value: product.price }); }, [product.slug, product.price]);

  const isOcc = (p: Product) => p.productType === "occasion" || !!p.isOccasion;
  const related = isOccasion
    ? sortOccasions((occasionList ?? []).filter((p) => isOcc(p) && p.slug !== product.slug)).slice(0, 3)
    : (newList ?? [])
        .filter((p) => !isOcc(p) && p.slug !== product.slug && (p.brand === product.brand || p.category === product.category))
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

  const keySpecs = isOccasion
    ? occasionSpecs(product).map((s, i) => ({ icon: [CalendarDays, Gauge, Zap][i] ?? Zap, label: s.label, value: s.value }))
    : [
        { icon: Zap, label: "Vermogen", value: product.power },
        { icon: BatteryCharging, label: "Accu", value: product.battery },
        { icon: Gauge, label: product.topSpeed ? "Topsnelheid" : "Bereik", value: product.topSpeed || product.range },
        { icon: Weight, label: "Gewicht", value: product.weight },
      ];

  const badges: DetailBadge[] = isOccasion
    ? [
        { label: "Occasion" },
        ...(product.badge && !["occasion", "verkocht"].includes(product.badge.toLowerCase()) ? [{ label: product.badge }] : []),
        ...(soldOut ? [{ label: "Verkocht", neutral: true }] : []),
        ...(plate ? [{ label: `${plate} kenteken`, neutral: true }] : []),
      ]
    : [
        ...(product.badge ? [{ label: product.badge }] : []),
        ...(soldOut ? [{ label: "Verkocht", neutral: true }] : product.stock != null && product.stock > 0 && !product.badge ? [{ label: "Uit voorraad" }] : product.status === "sale" && !product.badge ? [{ label: "Sale" }] : []),
        ...(plate ? [{ label: `${plate} kenteken`, neutral: true }] : []),
      ];

  const total = supportsPlate && withPlate ? product.price + PLATE_FEE : product.price;
  const priceLabel = supportsPlate && withPlate
    ? (Number.isInteger(total) ? formatPrice(total) : formatPriceExact(total))
    : formatPrice(product.price);
  const addToCart = () => { add(product.slug, 1, { colorId: color?.id, colorLabel: color?.label, withPlate: supportsPlate ? withPlate : undefined, fulfillment }); navigate({ to: "/winkelwagen" }); };
  const reserve = () => { add(product.slug, 1, { colorId: color?.id, colorLabel: color?.label, withPlate: supportsPlate ? withPlate : undefined, fulfillment, reservation: true }); navigate({ to: "/winkelwagen" }); };
  const instalments = instalmentOptions(total);
  const leadTime = (product.specs ?? []).find((s: { label: string; value: string }) => /^levertijd$/i.test(s.label.trim()))?.value;
  const testRide = { onderwerp: "Proefrit" as const, model: product.name };
  // Intro above the description: written copy for models that only had a spec list, own record facts for occasions.
  const plateFeeLabel = formatPriceExact(PLATE_FEE);
  const newModelSlug = isOccasion ? OCCASION_NEW_MODEL[product.slug] : undefined;
  const introSource = isOccasion
    ? (newModelSlug ? occasionIntro(product.name, occasionSpecs(product).slice(0, 2).filter((f): f is { label: string; value: string } => !!f.value)) : [])
    : PRODUCT_INTROS[product.slug] ?? [];
  const intro = introSource.map((t) => fillIntro(t, formatPrice(product.price), plateFeeLabel));
  // Extra copy (who it is for, alternatives from our own offer); alternatives that are not visible are left out.
  const extra = isOccasion ? undefined : PRODUCT_EXTRAS[product.slug];
  const alternatives = (extra?.alternatives ?? []).flatMap((alt) => {
    const m = (newList ?? []).find((x) => x.slug === alt.slug);
    return m ? [{ slug: m.slug, name: m.name, text: fillIntro(alt.text, formatPrice(m.price), plateFeeLabel) }] : [];
  });
  const listLink = isOccasion ? { label: "Occasions", to: "/occasions" } : { label: "E-crossers", to: "/e-crossers" };
  const crumbs = [
    { label: "Home", to: "/" },
    listLink,
    ...(brandPage ? [{ label: String(product.brand), to: brandPage }] : [{ label: String(product.brand) }]),
    { label: product.name },
  ];

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-detail">
        <div className="ec-container">
          <Breadcrumbs items={crumbs} className="ec-page-crumbs ec-detail-crumbs" />

          <div className="ec-detail-hero">
            <DetailGallery
              images={images}
              alt={`${product.name} – elektrische crossmotor van ${product.brand}`}
              badges={badges}
              caption={hasColors && color ? <>Kleur: <strong>{color.label}</strong></> : undefined}
              activeIdx={activeIdx}
              onSelect={setActiveIdx}
            />

            <div className="ec-detail-info">
              <p className="ec-eyebrow">{product.brand}{isOccasion ? ", Occasion" : ""}</p>
              <h1>{product.name}</h1>
              {product.shortDescription && <p className="ec-detail-intro">{product.shortDescription}</p>}

              <DetailKeySpecs items={keySpecs} />

              <div className="ec-detail-price">
                {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
                <strong>{priceLabel}</strong>
                <span>incl. BTW</span>
              </div>
              {supportsPlate && withPlate && (
                <p className="ec-detail-note"><strong>Rijklaarprijs</strong>: incl. {formatPriceExact(PLATE_FEE)} kenteken en registratie (motor {formatPrice(product.price)})</p>
              )}
              {!soldOut && (
                <p className="ec-detail-note">
                  {instalments
                    ? <>Gespreid betalen: 3 termijnen van <strong>{formatPriceExact(instalments.per)}</strong> via {instalments.methods.join(" of ")}, na een korte kredietcheck.</>
                    : total > INSTALMENTS_MAX
                      ? <>Gespreid betalen kan online tot {formatPrice(INSTALMENTS_MAX)}. Reserveer deze motor met {formatPrice(RESERVATION_DEPOSIT)} aanbetaling en betaal de rest bij ophalen.</>
                      : null}
                </p>
              )}
              {!soldOut && (
                <p className="ec-detail-stock">
                  {product.stock != null && product.stock > 0 ? "Op voorraad in Heemstede, bekijken op afspraak" : "Op bestelling leverbaar"}
                  {leadTime ? `, levertijd ${leadTime}` : product.stock != null && product.stock > 0 ? "" : ", levertijd in overleg"}
                </p>
              )}
              <dl className="ec-detail-facts">
                <div><dt>Kenteken</dt><dd>{plateFact}</dd></div>
                <div><dt>Bezorging</dt><dd>NL, BE, DE in overleg</dd></div>
                <div><dt>Onderhoud</dt><dd>Eigen werkplaats Heemstede</dd></div>
              </dl>
              {reg.classes.length > 0 && (
                <p className="ec-detail-note">Bekijk elke <Link to={PLATE_PAGE} className="underline">elektrische crossmotor met kenteken</Link> uit ons aanbod.</p>
              )}

              {hasColors && color && (
                <DetailOptionGroup label="Kleur" value={color.label} wrap>
                  {colors.map((c, idx) => (
                    <DetailOption key={idx} active={idx === colorIdx} onClick={() => setColorIdx(idx)} title={c.label} swatch={c.swatch} />
                  ))}
                </DetailOptionGroup>
              )}

              {supportsPlate && (
                <DetailOptionGroup label="Kenteken">
                  <DetailOption active={withPlate} onClick={() => setWithPlate(true)} title="Mét kenteken" sub={`+ ${formatPriceExact(PLATE_FEE)}, Direct rijklaar`} />
                  <DetailOption active={!withPlate} onClick={() => setWithPlate(false)} title="Zonder kenteken" sub="Zelfstandig regelen" />
                </DetailOptionGroup>
              )}
              <DetailOptionGroup label="Aflevering">
                <DetailOption active={fulfillment === "deliver"} onClick={() => setFulfillment("deliver")} title="Bezorgen" sub="NL, BE, DE, kosten op aanvraag" />
                <DetailOption active={fulfillment === "pickup"} onClick={() => setFulfillment("pickup")} title="Ophalen" sub="In onze showroom, op afspraak" />
              </DetailOptionGroup>

              <div className="ec-detail-buy" ref={buyRef}>
                {soldOut ? (
                  <Button className="ec-action" onClick={() => setNotify(true)}>
                    <span>{notify ? <>Bedankt, we mailen je <Check aria-hidden="true" /></> : <><Bell aria-hidden="true" /> Houd mij op de hoogte</>}</span>
                  </Button>
                ) : (
                  <>
                    <Button className="ec-action" onClick={addToCart}>
                      <span><ShoppingCart aria-hidden="true" /> In winkelwagen</span>
                    </Button>
                    <Button className="ec-action ec-outline" onClick={reserve} data-testid="reserve">
                      <span>Reserveer voor {formatPrice(RESERVATION_DEPOSIT)}</span>
                    </Button>
                  </>
                )}
              </div>
              {!soldOut && <p className="ec-detail-note">Reserveren: je betaalt nu {formatPrice(RESERVATION_DEPOSIT)} aanbetaling, de motor wordt voor je apart gezet en het restbedrag betaal je bij ophalen of levering.</p>}
              <div className="ec-detail-secondary">
                {soldOut ? (
                  <Button asChild className="ec-action ec-outline"><Link to="/contact"><span>Vraag beschikbaarheid</span></Link></Button>
                ) : (
                  <Button asChild className="ec-action ec-outline"><Link to="/contact" search={testRide}><span><CalendarDays aria-hidden="true" /> Plan proefrit</span></Link></Button>
                )}
                <Button asChild className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" /> WhatsApp over dit model</span></a></Button>
              </div>

              <DetailUsps items={[
                { icon: ShieldCheck, label: "Fabrieksgarantie via EWaves" },
                { icon: RotateCcw, label: "14 dagen wettelijke bedenktijd" },
                { icon: MessageCircle, label: "Vragen? Bel of WhatsApp direct met een monteur" },
              ]} />

              {(brandPage || comparisons.length > 0) && (
                <div className="ec-detail-links">
                  {brandPage && <a href={brandPage}>Meer over {product.brand}</a>}
                  {comparisons.map((c) => <a key={c.to} href={c.to}>Vergelijk {c.label}</a>)}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="ec-container ec-detail-body">
          <div className="ec-detail-split">
            {product.longDescription || intro.length > 0 ? (
              <DetailSection title={isOccasion ? "Over deze occasion" : "Over dit model"}>
                {intro.length > 0 && (
                  <div className="ec-detail-text ec-detail-lead">
                    {intro.map((t) => <p key={t}>{t}</p>)}
                    {newModelSlug && <p>Liever nieuw? Bekijk de <Link to="/e-crossers/$slug" params={{ slug: newModelSlug }}>nieuwe {product.name}</Link>.</p>}
                  </div>
                )}
                {extra && (
                  <div className="ec-detail-text ec-detail-lead ec-detail-extra">
                    <h3>Voor wie is de {product.name}?</h3>
                    {extra.who.map((t) => <p key={t}>{t}</p>)}
                    {alternatives.length > 0 && (
                      <>
                        <h3>Alternatieven voor de {product.name}</h3>
                        <ul>
                          {alternatives.map((alt) => (
                            <li key={alt.slug}><Link to="/e-crossers/$slug" params={{ slug: alt.slug }}>{alt.name}</Link>: {alt.text}</li>
                          ))}
                        </ul>
                        <p>Meer modellen naast elkaar zien? Bekijk de <Link to="/vergelijken">beste elektrische crossmotor per situatie</Link>.</p>
                      </>
                    )}
                  </div>
                )}
                {product.longDescription && <div className="ec-detail-text">{product.longDescription}</div>}
              </DetailSection>
            ) : null}
            <DetailSection title="Specificaties" sub={product.name} className={product.longDescription || intro.length > 0 ? "" : "lg:col-span-2"}>
              <DetailSpecTable rows={specs} wide={!product.longDescription && intro.length === 0} />
            </DetailSection>
          </div>

          <DetailSection title={`Veelgestelde vragen over de ${product.name}`} sub="FAQ">
            <ProductFaq product={product} />
          </DetailSection>

          {related.length > 0 && (
            <DetailSection
              title={isOccasion ? "Meer occasions" : "Gerelateerde modellen"}
              aside={<Link to={isOccasion ? "/occasions" : "/e-crossers"} className="ec-detail-more">{isOccasion ? "Alle occasions" : "Alle modellen"}</Link>}
            >
              <div className="ec-model-grid">
                {related.map((p) => isOccasion ? <OccasionModelCard key={p.slug} product={p} /> : <ECrosserModelCard key={p.slug} product={p} />)}
              </div>
              {brandPage && (
                <div className="ec-detail-links">
                  <Link to={brandPage}>Alle {product.brand} modellen</Link>
                </div>
              )}
              {brandPosts.length > 0 && (
                <div className="ec-detail-reading">
                  <h3>Lees meer over {product.brand}</h3>
                  <ul>
                    {brandPosts.map((b) => (
                      <li key={b.slug}><Link to="/blog/$slug" params={{ slug: b.slug }}>{b.title}</Link></li>
                    ))}
                  </ul>
                </div>
              )}
            </DetailSection>
          )}
        </div>

        <div className="ec-container">
          <DetailHelp
            eyebrow="Persoonlijk advies, Heemstede"
            title={isOccasion ? "Vragen over deze occasion?" : "Vragen over dit model?"}
            text="Bel, mail of WhatsApp voor eerlijk advies, of plan een proefrit op afspraak in onze showroom in Heemstede."
          >
            <Button asChild className="ec-action"><Link to="/contact" search={testRide}><span>Plan een proefrit</span></Link></Button>
            <Button asChild className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" /> WhatsApp</span></a></Button>
          </DetailHelp>
        </div>

        <DetailBuyBar watch={buyRef} price={priceLabel} note="incl. BTW">
          {soldOut ? (
            <Button asChild className="ec-action"><Link to="/contact"><span>Vraag beschikbaarheid</span></Link></Button>
          ) : (
            <Button className="ec-action" onClick={addToCart}><span><ShoppingCart aria-hidden="true" /> In winkelwagen</span></Button>
          )}
        </DetailBuyBar>
      </div>
    </Layout>
  );
}

function ProductFaq({ product }: { product: Product }) {
  const faqs = useMemo(() => buildProductFaqs(product), [product]);
  return <DetailFaq faqs={faqs} />;
}
