import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Layout } from "@/components/site/Layout";
// Placeholder no longer needed — direct <img> with hue-rotate filter
import { ProductCard } from "@/components/site/ProductCard";
import { formatPrice, getProduct, products as staticProducts, mapDbProduct, useDbProducts, type Product } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";
import { getProductImage } from "@/lib/images";
import { useCart } from "@/lib/cart";
import { Check, ShieldCheck, Truck, Wrench } from "lucide-react";

import falconPurpleBlack from "@/assets/falcon-purple-black.png.asset.json";
import falconPurpleWhite from "@/assets/falcon-purple-white.png.asset.json";
import falconRedBlack from "@/assets/falcon-red-black.png.asset.json";
import falconYellowBlack from "@/assets/falcon-yellow-black.png.asset.json";

// Color variants — real product photography per colorway (white background removed).
type ColorOption = {
  id: string;
  label: string;
  swatch: string; // hex for UI dot
  image: string;
};

const COLOR_OPTIONS: ColorOption[] = [
  { id: "red-black", label: "Rood / Zwart", swatch: "#E63946", image: falconRedBlack.url },
  { id: "yellow-black", label: "Geel / Zwart", swatch: "#F1C40F", image: falconYellowBlack.url },
  { id: "purple-black", label: "Paars / Zwart", swatch: "#7B3FA0", image: falconPurpleBlack.url },
  { id: "purple-white", label: "Paars / Wit", swatch: "#B49CD8", image: falconPurpleWhite.url },
];

// Slugs that ship with the per-color image picker
const COLORIZABLE = new Set(["79bike-falcon-pro-l1e"]);


export const Route = createFileRoute("/e-crossers/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} — EWaves` },
          { name: "description", content: loaderData.product.shortDescription },
          { property: "og:title", content: `${loaderData.product.name} — EWaves` },
          { property: "og:description", content: loaderData.product.shortDescription },
        ]
      : [],
  }),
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
  const { product: initialProduct } = Route.useLoaderData();
  const [product, setProduct] = useState<Product>(initialProduct);
  const dbList = useDbProducts();
  const { add } = useCart();
  const navigate = useNavigate();
  const [notify, setNotify] = useState(false);
  const [color, setColor] = useState<ColorOption>(COLOR_OPTIONS[0]);

  useEffect(() => {
    supabase.from("products").select("*").eq("slug", initialProduct.slug).eq("is_visible", true).maybeSingle()
      .then(({ data }) => { if (data) setProduct(mapDbProduct(data)); });
  }, [initialProduct.slug]);

  const productsList = dbList ?? staticProducts;
  const related = productsList
    .filter((p) => p.slug !== product.slug && (p.brand === product.brand || p.category === product.category))
    .slice(0, 3);

  const soldOut = product.status === "sold-out";
  const fallbackImg = getProductImage(product.slug, product.brand);
  const img = product.imageUrl || fallbackImg;
  const canColor = COLORIZABLE.has(product.slug);
  const filterStyle = canColor
    ? { filter: `hue-rotate(${color.hueRotate}deg) saturate(${color.saturate ?? 1})` }
    : undefined;


  const specs = [
    ["Merk", product.brand],
    ["Categorie", product.category],
    ["Type", product.street ?? "—"],
    ["Vermogen", product.power ?? "—"],
    ["Topsnelheid", product.topSpeed ?? "—"],
    ["Actieradius", product.range ?? "—"],
    ["Gewicht", product.weight ?? "—"],
    ["Accu", product.battery ?? "—"],
  ] as const;

  return (
    <Layout>
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-16">
          <nav className="text-xs uppercase tracking-wider text-foreground/50 mb-8">
            <Link to="/" className="hover:text-brand">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/e-crossers" className="hover:text-brand">E-Crossers</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground/80">{product.brand}</span>
          </nav>

          <div className="grid lg:grid-cols-5 gap-10 lg:gap-14">
            <div className="lg:col-span-3 space-y-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface border border-border">
                <img
                  src={img}
                  alt={`${product.name}${canColor ? ` — ${color.label.toLowerCase()}` : ""}`}
                  loading="eager"
                  decoding="sync"
                  style={filterStyle}
                  className={`absolute inset-0 size-full ${canColor ? "object-contain p-6" : "object-cover"} transition-[filter,transform] duration-500 ease-out hover:scale-[1.02]`}
                />
                {canColor && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-background/80 backdrop-blur px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-foreground/70 border border-border">
                    Kleur: <span className="text-foreground font-semibold">{color.label}</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="relative aspect-square overflow-hidden rounded-2xl bg-surface border border-border"
                  >
                    <img
                      src={img}
                      alt={`${product.name} detail`}
                      loading="lazy"
                      decoding="async"
                      style={filterStyle}
                      className={`absolute inset-0 size-full ${canColor ? "object-contain p-3" : "object-cover"} transition-[filter] duration-500`}
                    />
                  </div>
                ))}
              </div>
            </div>




            <div className="lg:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-brand mb-3">
                {product.brand}
              </div>
              <h1 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
                {product.name}
              </h1>

              <div className="mt-6 flex items-center gap-3">
                {product.oldPrice && (
                  <span className="text-foreground/40 line-through text-lg">
                    {formatPrice(product.oldPrice)}
                  </span>
                )}
                <span className="font-display text-3xl font-semibold">
                  {formatPrice(product.price)}
                </span>
                {product.badge && (
                  <span className="text-xs uppercase tracking-wider bg-brand text-brand-foreground rounded-full px-3 py-1 font-semibold">
                    {product.badge}
                  </span>
                )}
              </div>

              <p className="mt-6 text-foreground/70 leading-relaxed">
                {product.shortDescription}
              </p>

              {canColor && (
                <div className="mt-8">
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-xs uppercase tracking-[0.25em] text-foreground/50">
                      Kleur
                    </span>
                    <span className="text-sm text-foreground/80 font-medium">
                      {color.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {COLOR_OPTIONS.map((c) => {
                      const active = c.id === color.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setColor(c)}
                          aria-label={c.label}
                          aria-pressed={active}
                          className={`relative size-11 rounded-full border-2 transition-all ${
                            active
                              ? "border-foreground scale-110"
                              : "border-border hover:border-foreground/60"
                          }`}
                          style={{ backgroundColor: c.swatch }}
                        >
                          {active && (
                            <span className="absolute inset-0 rounded-full ring-2 ring-offset-2 ring-offset-background ring-brand" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}


              <div className="mt-8 flex flex-wrap gap-3">
                {soldOut ? (
                  <>
                    <button
                      onClick={() => setNotify(true)}
                      className="inline-flex items-center px-7 py-4 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
                    >
                      {notify ? "Bedankt — we mailen je ✓" : "Houd mij op de hoogte"}
                    </button>
                    <Link
                      to="/contact"
                      className="inline-flex items-center px-7 py-4 rounded-full border border-border hover:border-brand transition font-medium"
                    >
                      Vraag beschikbaarheid
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { add(product.slug, 1); navigate({ to: "/winkelwagen" }); }}
                      className="inline-flex items-center px-7 py-4 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
                    >
                      In winkelwagen
                    </button>
                    <Link
                      to="/contact"
                      className="inline-flex items-center px-7 py-4 rounded-full border border-border hover:border-brand transition font-medium"
                    >
                      Plan proefrit
                    </Link>
                  </>
                )}
              </div>


              <ul className="mt-8 space-y-3 text-sm">
                {[
                  { icon: ShieldCheck, label: "Garantie op nieuwe modellen" },
                  { icon: Wrench, label: "Service via eigen werkplaats" },
                  { icon: Truck, label: "Persoonlijke bezorging NL · BE · DE" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-foreground/80">
                    <Icon className="size-4 text-brand" /> {label}
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-xs text-foreground/40">
                Neem vóór het bestellen contact op voor actuele voorraad en persoonlijk advies.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-8">
            Specificaties
          </h2>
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

      <section className="py-20 lg:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold">
              Gerelateerde modellen
            </h2>
            <Link to="/e-crossers" className="text-sm text-foreground/70 hover:text-brand">
              Alle modellen →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}

// Suppress unused import warning
void Check;
