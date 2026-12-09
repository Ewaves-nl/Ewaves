import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { storageImg } from "@/lib/images";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { PartModelCard } from "@/components/site/PartModelCard";
import { DetailBuyBar, DetailGallery, DetailHelp, DetailKeySpecs, DetailOption, DetailOptionGroup, DetailQty, DetailSection, DetailSpecTable, DetailUsps, type DetailBadge } from "@/components/site/ProductDetailKit";
import { useSiteContent } from "@/lib/site-content";
import { truncateWords } from "@/lib/seo-text";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import type { PartProduct } from "@/lib/parts";
import { toast } from "sonner";
import { ArrowLeft, Hash, Layers, MessageCircle, Phone, RotateCcw, ShoppingCart, Tag, Truck, Wrench } from "lucide-react";

const PHONE_TEL = "+31613793079";

const AVAILABILITY: Record<string, string> = {
  in_stock: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
  backorder: "https://schema.org/BackOrder",
  preorder: "https://schema.org/PreOrder",
  on_request: "https://schema.org/PreOrder",
};

export const Route = createFileRoute("/onderdeel/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("slug", params.slug)
      .eq("is_visible", true)
      .maybeSingle();
    if (!data) throw notFound();
    let category: { slug: string; title: string } | null = null;
    if (data.part_category_id) {
      const { data: cat } = await supabase
        .from("part_categories")
        .select("slug,title")
        .eq("id", data.part_category_id)
        .maybeSingle();
      category = cat ?? null;
    }
    let related: PartProduct[] = [];
    if (data.part_category_id) {
      const { data: rel } = await supabase
        .from("products")
        .select("*")
        .eq("is_visible", true)
        .eq("part_category_id", data.part_category_id)
        .neq("slug", params.slug)
        .order("is_bestseller", { ascending: false })
        .order("sort_order")
        .limit(4);
      related = (rel ?? []) as any as PartProduct[];
    }
    return { product: data as any as PartProduct & { colors?: unknown }, category, related };
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.product;
    const cat = loaderData?.category;
    const url = `https://ewaves.nl/onderdeel/${params.slug}`;
    const TITLE = truncateWords(p?.seo_title || (p?.name ? `${p.name} kopen | EWaves onderdelen` : "Onderdeel | EWaves"), 60);
    const DESC = truncateWords(
      p?.meta_description ||
        p?.short_description ||
        "Onderdelen en upgrades voor Sur-Ron, Talaria, 79Bike en E-Ride Pro. Snelle levering vanuit Heemstede.",
      158,
    );
    const imgs = p
      ? Array.from(new Set([p.image_url, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter((u): u is string => !!u && u.startsWith("https://"))))
      : [];
    const ogImage = imgs[0] ? storageImg(imgs[0], 1200) : null;
    const schema = p
      ? {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Product",
              name: p.name,
              description: p.long_description || p.short_description || DESC,
              image: imgs.slice(0, 10).map((u) => storageImg(u, 1200)),
              ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
              sku: p.sku || p.article_number || p.slug,
              ...(cat?.title ? { category: cat.title } : {}),
              url,
              itemCondition: "https://schema.org/NewCondition",
              ...(Number(p.price) > 0
                ? {
                    offers: {
                      "@type": "Offer",
                      price: Number(p.price).toFixed(2),
                      priceCurrency: "EUR",
                      availability: AVAILABILITY[p.stock_status] ?? "https://schema.org/PreOrder",
                      url,
                      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
                      itemCondition: "https://schema.org/NewCondition",
                      seller: { "@type": "Organization", name: "EWaves", url: "https://ewaves.nl" },
                    },
                  }
                : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://ewaves.nl" },
                { "@type": "ListItem", position: 2, name: "Onderdelen", item: "https://ewaves.nl/onderdelen" },
                ...(cat
                  ? [{ "@type": "ListItem", position: 3, name: cat.title, item: `https://ewaves.nl/onderdelen/${cat.slug}` }]
                  : []),
                { "@type": "ListItem", position: cat ? 4 : 3, name: p.name, item: url },
              ],
            },
          ],
        }
      : null;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(ogImage
          ? [
              { property: "og:image", content: ogImage },
              { name: "twitter:image", content: ogImage },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: schema ? [{ type: "application/ld+json", children: JSON.stringify(schema) }] : [],
    };
  },
  component: PartDetailPage,
  errorComponent: ({ error }) => (
    <EcMessagePage eyebrow="Onderdelen" title="Er ging iets mis." accent="mis" alert text="Deze pagina kon niet geladen worden. Probeer het opnieuw of neem contact met ons op." actions={<Link to="/onderdelen" search={{}} className="ec-action"><span>← Terug naar onderdelen</span></Link>} />
  ),
  notFoundComponent: () => (
    <EcMessagePage eyebrow="Onderdelen" title="Product niet gevonden" accent="niet gevonden" actions={<Link to="/onderdelen" search={{}} className="ec-action"><span>← Terug naar onderdelen</span></Link>} />
  ),
});

function PartDetailPage() {
  const { product, category, related } = Route.useLoaderData();
  const navigate = useNavigate();
  const cart = useCart();
  const { company } = useSiteContent();
  const wa = `https://wa.me/${company.whatsapp.replace(/\D/g, "")}`;
  const buyRef = useRef<HTMLDivElement>(null);
  const [colorId, setColorId] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState<string | null>(product.image_url ?? null);
  useEffect(() => {
    setActiveImg(product.image_url ?? null);
    setColorId(undefined);
    setQty(1);
  }, [product.slug, product.image_url]);

  const colors = useMemo(() => {
    const raw = (product as any)?.colors;
    return Array.isArray(raw) ? (raw as { id: string; label: string; swatch?: string; image?: string }[]) : [];
  }, [product]);

  // Preselect the first variant so the add-to-cart button never silently blocks
  useEffect(() => {
    if (colors.length > 0 && !colorId) {
      setColorId(colors[0].id);
      if (colors[0].image) setActiveImg(colors[0].image);
    }
  }, [colors, colorId]);

  const gallery = useMemo(() => {
    const g = Array.isArray(product?.gallery) ? product!.gallery : [];
    const all = [product?.image_url, ...g, ...colors.map((c) => c.image)].filter(Boolean) as string[];
    return Array.from(new Set(all));
  }, [product, colors]);
  const activeIdx = Math.max(0, activeImg ? gallery.indexOf(activeImg) : 0);

  const inStock = product.stock_status === "in_stock";
  const soldOut = product.stock_status === "out_of_stock" || product.stock_status === "sold_out";
  const selectedColor = colors.find((c) => c.id === colorId);
  const price = Number(product.price);
  const priceLabel = price > 0 ? formatPrice(price) : "Op aanvraag";
  const isTuning = (product as any).product_type === "accessoire";

  function addToCart(goToCart: boolean) {
    if (colors.length > 0 && !colorId) {
      toast.error("Kies eerst een kleur/variant");
      return;
    }
    cart.add(product!.slug, qty, selectedColor ? { colorId: selectedColor.id, colorLabel: selectedColor.label } : undefined);
    toast.success(`${product!.name} toegevoegd aan winkelwagen`);
    if (goToCart) navigate({ to: "/winkelwagen" });
  }

  const badges: DetailBadge[] = [
    soldOut ? { label: "Uitverkocht", neutral: true } : inStock ? { label: "Op voorraad" } : { label: "Op bestelling", neutral: true },
    ...(product.is_sale || product.old_price ? [{ label: "Sale" }] : []),
    ...(product.is_bestseller ? [{ label: "Bestseller" }] : []),
  ];
  const crumbs = [
    { label: "Home", to: "/" },
    isTuning ? { label: "Tuning", to: "/tuning" } : { label: "Onderdelen", to: "/onderdelen" },
    ...(category ? [{ label: category.title, to: `/onderdelen/${category.slug}` }] : []),
    { label: product.name },
  ];
  const compatible = product.compatible_models ?? [];
  const hasSpecs = (product.specs?.length ?? 0) > 0;

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-detail">
        <div className="ec-container">
          <Breadcrumbs items={crumbs} className="ec-page-crumbs ec-detail-crumbs" />

          <div className="ec-detail-hero">
            <DetailGallery
              images={gallery}
              alt={`${product.name}${product.brand ? ` – ${product.brand}` : ""}`}
              badges={badges}
              caption={selectedColor ? <>Variant: <strong>{selectedColor.label}</strong></> : undefined}
              activeIdx={activeIdx}
              onSelect={(i) => setActiveImg(gallery[i] ?? null)}
              maxThumbs={10}
            />

            <div className="ec-detail-info">
              <p className="ec-eyebrow">{[product.brand, category?.title].filter(Boolean).join(" · ") || "Onderdeel"}</p>
              <h1>{product.name}</h1>
              {product.short_description && <p className="ec-detail-intro">{product.short_description}</p>}

              <DetailKeySpecs items={[
                { icon: Tag, label: "Merk", value: product.brand },
                { icon: Hash, label: "Art.nr.", value: product.article_number || product.sku },
                { icon: Layers, label: "Past op", value: compatible.length ? `${compatible.length} ${compatible.length === 1 ? "model" : "modellen"}` : null },
              ]} />

              <div className="ec-detail-price">
                {product.old_price && <del>{formatPrice(Number(product.old_price))}</del>}
                <strong>{priceLabel}</strong>
                <span>incl. {Number(product.vat_percent ?? 21)}% btw</span>
              </div>
              <p className={`ec-detail-stock${inStock ? "" : " is-muted"}`}>
                {inStock ? "Op voorraad — snel verzonden" : product.delivery_time || "Op aanvraag"}
              </p>

              {colors.length > 0 && (
                <DetailOptionGroup label="Kleur / variant" value={selectedColor?.label} wrap>
                  {colors.map((c) => (
                    <DetailOption
                      key={c.id}
                      active={colorId === c.id}
                      onClick={() => { setColorId(c.id); if (c.image) setActiveImg(c.image); }}
                      title={c.label}
                      swatch={c.swatch}
                    />
                  ))}
                </DetailOptionGroup>
              )}

              <div className="ec-detail-buy" ref={buyRef}>
                <DetailQty value={qty} onChange={setQty} />
                <Button className="ec-action" onClick={() => addToCart(true)} disabled={price <= 0}>
                  <span><ShoppingCart aria-hidden="true" /> In winkelwagen</span>
                </Button>
              </div>
              <div className="ec-detail-secondary">
                <Button asChild className="ec-action ec-outline"><a href={`tel:${PHONE_TEL}`}><span><Phone aria-hidden="true" /> Bel ons</span></a></Button>
                <Button asChild className="ec-action ec-outline"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" /> WhatsApp</span></a></Button>
              </div>
              <button type="button" className="ec-detail-back" onClick={() => window.history.back()}>
                <ArrowLeft aria-hidden="true" /> Terug
              </button>

              <DetailUsps items={[
                { icon: Wrench, label: "Eigen werkplaats in Heemstede" },
                { icon: Truck, label: "Bezorging in NL · BE · DE" },
                { icon: RotateCcw, label: "14 dagen bedenktijd" },
                { icon: MessageCircle, label: "Vragen? Bel of WhatsApp ons" },
              ]} />
            </div>
          </div>
        </div>

        {(product.long_description || hasSpecs || compatible.length > 0 || related.length > 0) && (
          <div className="ec-container ec-detail-body">
            {(product.long_description || hasSpecs || compatible.length > 0) && (
              <div className="ec-detail-split">
                {product.long_description && (
                  <DetailSection title="Omschrijving">
                    <div className="ec-detail-text">{product.long_description}</div>
                  </DetailSection>
                )}
                {(hasSpecs || compatible.length > 0) && (
                  <div className="grid gap-12">
                    {hasSpecs && (
                      <DetailSection title="Specificaties">
                        <DetailSpecTable rows={product.specs.map((sp) => [sp.label, sp.value] as [string, string])} />
                      </DetailSection>
                    )}
                    {compatible.length > 0 && (
                      <DetailSection title="Past op">
                        <div className="ec-detail-tags">
                          {compatible.map((m) => <span key={m}>{m}</span>)}
                        </div>
                      </DetailSection>
                    )}
                  </div>
                )}
              </div>
            )}

            {related.length > 0 && (
              <DetailSection
                title={category ? `Meer ${category.title}` : "Gerelateerde onderdelen"}
                aside={category ? <Link to="/onderdelen/$slug" params={{ slug: category.slug }} className="ec-detail-more">Alles in {category.title} →</Link> : undefined}
              >
                <div className="parts-overview">
                  <div className="ec-model-grid parts-grid">
                    {related.map((p) => <PartModelCard key={p.slug} product={p} />)}
                  </div>
                </div>
              </DetailSection>
            )}
          </div>
        )}

        <div className="ec-container">
          <DetailHelp
            eyebrow="Werkplaats · Heemstede"
            title="Vragen over dit onderdeel?"
            text="Twijfel je of dit onderdeel op jouw model past? Stuur ons een bericht via WhatsApp of bel ons."
          >
            <Button asChild className="ec-action"><a href={wa} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" /> WhatsApp ons</span></a></Button>
            <Button asChild className="ec-action ec-outline"><a href={`tel:${PHONE_TEL}`}><span><Phone aria-hidden="true" /> Bel ons</span></a></Button>
          </DetailHelp>
        </div>

        <DetailBuyBar watch={buyRef} price={priceLabel} note={`incl. ${Number(product.vat_percent ?? 21)}% btw`}>
          <Button className="ec-action" onClick={() => addToCart(true)} disabled={price <= 0}>
            <span><ShoppingCart aria-hidden="true" /> In winkelwagen</span>
          </Button>
        </DetailBuyBar>
      </div>
    </Layout>
  );
}
