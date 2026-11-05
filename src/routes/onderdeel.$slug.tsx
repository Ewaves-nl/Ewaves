import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, storageSrcSet } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import type { PartProduct } from "@/lib/parts";
import { toast } from "sonner";
import { ArrowLeft, Phone, ShoppingCart, Check } from "lucide-react";

const PHONE_TEL = "+31613793079";

function truncateWords(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,.;:—–-]+$/, "") + "…";
}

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
    return { product: data as any as PartProduct & { colors?: unknown }, category };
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
              ...(Number(p.price) > 0
                ? {
                    offers: {
                      "@type": "Offer",
                      price: Number(p.price).toFixed(2),
                      priceCurrency: "EUR",
                      availability: AVAILABILITY[p.stock_status] ?? "https://schema.org/PreOrder",
                      url,
                      seller: { "@type": "Organization", name: "EWaves" },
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
    <Layout>
      <div role="alert" className="py-32 text-center">{error instanceof Error ? error.message : "Er ging iets mis"}</div>
    </Layout>
  ),
  notFoundComponent: () => (
    <Layout>
      <div className="py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-3">Product niet gevonden</h1>
        <Link to="/onderdelen" search={{}} className="text-brand">
          ← Terug naar onderdelen
        </Link>
      </div>
    </Layout>
  ),
});

function PartDetailPage() {
  const { product, category } = Route.useLoaderData();
  const navigate = useNavigate();
  const cart = useCart();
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

  const inStock = product.stock_status === "in_stock";
  const selectedColor = colors.find((c) => c.id === colorId);
  const price = Number(product.price);

  function addToCart(goToCart: boolean) {
    if (colors.length > 0 && !colorId) {
      toast.error("Kies eerst een kleur/variant");
      return;
    }
    cart.add(product!.slug, qty, selectedColor ? { colorId: selectedColor.id, colorLabel: selectedColor.label } : undefined);
    toast.success(`${product!.name} toegevoegd aan winkelwagen`);
    if (goToCart) navigate({ to: "/winkelwagen" });
  }

  return (
    <Layout>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-24 pb-4">
          <nav className="text-xs text-foreground/50 flex flex-wrap items-center gap-1.5">
            <Link to="/onderdelen" search={{}} className="hover:text-brand">
              Onderdelen
            </Link>
            {category && (
              <>
                <span>·</span>
                <Link to="/onderdelen/$slug" params={{ slug: category.slug }} className="hover:text-brand">
                  {category.title}
                </Link>
              </>
            )}
            <span>·</span>
            <span className="text-foreground/70">{product.name}</span>
          </nav>
        </div>
      </section>

      <section className="py-10 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative aspect-square rounded-2xl border border-border bg-muted/20 overflow-hidden">
              {activeImg ? (
                <SignedImg src={activeImg} alt={product.name} sizes="(min-width:1024px) 50vw, 100vw" width={1000} height={1000} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-contain p-6" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-foreground/30 text-sm">Geen foto</div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {gallery.slice(0, 10).map((img) => (
                  <button
                    key={img}
                    onClick={() => setActiveImg(img)}
                    className={`relative aspect-square rounded-xl border overflow-hidden bg-muted/20 ${
                      activeImg === img ? "border-brand" : "border-border hover:border-brand/50"
                    }`}
                  >
                    <SignedImg src={storageImg(img, 240)} srcSet={storageSrcSet(img, [120, 240])} sizes="120px" width={120} height={120} alt="" className="absolute inset-0 h-full w-full object-contain p-2" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.brand && (
              <div className="text-[10px] uppercase tracking-[0.25em] text-foreground/50">{product.brand}</div>
            )}
            <h1 className="font-display text-3xl lg:text-4xl font-semibold mt-2">{product.name}</h1>

            <div className="mt-4 flex items-baseline gap-3">
              {product.old_price && (
                <span className="text-sm text-foreground/40 line-through">{formatPrice(Number(product.old_price))}</span>
              )}
              <span className="font-display text-3xl font-semibold">
                {price > 0 ? formatPrice(price) : "Op aanvraag"}
              </span>
              <span className="text-xs text-foreground/50">incl. {Number(product.vat_percent ?? 21)}% btw</span>
            </div>

            <div className="mt-3 text-xs">
              <span className={`inline-flex items-center gap-1.5 ${inStock ? "text-emerald-500" : "text-foreground/50"}`}>
                <span className={`size-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-foreground/30"}`} />
                {inStock ? "Op voorraad — snel verzonden" : product.delivery_time || "Op aanvraag"}
              </span>
            </div>

            {product.short_description && (
              <p className="mt-5 text-foreground/70 leading-relaxed">{product.short_description}</p>
            )}

            {colors.length > 0 && (
              <div className="mt-7">
                <div className="text-xs uppercase tracking-[0.2em] text-foreground/50 mb-3">
                  Kleur / variant {selectedColor && <span className="text-foreground/80">— {selectedColor.label}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setColorId(c.id);
                        if (c.image) setActiveImg(c.image);
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-colors ${
                        colorId === c.id ? "border-brand text-foreground" : "border-border text-foreground/70 hover:border-brand/50"
                      }`}
                    >
                      {c.swatch && (
                        <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: c.swatch }} />
                      )}
                      {c.label}
                      {colorId === c.id && <Check className="size-3.5 text-brand" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-border">
                <button className="px-3.5 py-2 text-foreground/70 hover:text-foreground" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span className="w-8 text-center text-sm">{qty}</span>
                <button className="px-3.5 py-2 text-foreground/70 hover:text-foreground" onClick={() => setQty((q) => q + 1)}>
                  +
                </button>
              </div>
              <Button size="lg" className="flex-1" onClick={() => addToCart(true)} disabled={price <= 0}>
                <ShoppingCart className="size-4" /> In winkelwagen
              </Button>
            </div>

            <div className="mt-3 flex flex-col sm:flex-row gap-3">
              <Button variant="outline" size="lg" asChild className="flex-1">
                <a href={`tel:${PHONE_TEL}`}>
                  <Phone className="size-4" /> Bel ons
                </a>
              </Button>
              <Button variant="ghost" size="lg" className="flex-1" onClick={() => window.history.back()}>
                <ArrowLeft className="size-4" /> Terug
              </Button>
            </div>

            {(product.long_description || (product.specs?.length ?? 0) > 0 || (product.compatible_models?.length ?? 0) > 0) && (
              <div className="mt-10 space-y-6">
                {product.long_description && (
                  <div>
                    <h2 className="font-display text-lg font-semibold mb-2">Omschrijving</h2>
                    <p className="text-sm text-foreground/70 leading-relaxed whitespace-pre-line">{product.long_description}</p>
                  </div>
                )}
                {(product.specs?.length ?? 0) > 0 && (
                  <div>
                    <h2 className="font-display text-lg font-semibold mb-2">Specificaties</h2>
                    <dl className="text-sm divide-y divide-border rounded-xl border border-border overflow-hidden">
                      {product.specs.map((s, i) => (
                        <div key={i} className="flex justify-between gap-4 px-4 py-2.5">
                          <dt className="text-foreground/60">{s.label}</dt>
                          <dd className="text-foreground/90 text-right">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                {(product.compatible_models?.length ?? 0) > 0 && (
                  <div>
                    <h2 className="font-display text-lg font-semibold mb-2">Past op</h2>
                    <div className="flex flex-wrap gap-2">
                      {product.compatible_models.map((m) => (
                        <span key={m} className="rounded-full border border-border px-3 py-1 text-xs text-foreground/70">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
