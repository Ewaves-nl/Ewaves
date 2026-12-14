import { createFileRoute, Link } from "@tanstack/react-router";
import { isBikeType } from "@/lib/product-url";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { SectionHead, MoreLink } from "@/components/site/EcSection";
import { fetchDbProducts, useDbProducts } from "@/lib/products";
import { popularProducts } from "@/lib/brand-media";
import { Placeholder } from "@/components/site/Placeholder";
import { THUMB_WIDTHS } from "@/lib/images";
import { useCart, lineUnitPrice, PLATE_FEE } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { getProductImage, productImage } from "@/lib/images";
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, Plus, RotateCcw, ShieldCheck, ShoppingCart, Trash2, Truck, Wrench } from "lucide-react";
import { CallbackButton } from "@/components/site/CallbackButton";
import { DiscountBox } from "@/components/site/DiscountBox";
import { useDiscount } from "@/lib/use-discount";

export const Route = createFileRoute("/winkelwagen")({
  head: () => ({
    meta: [
      { title: "Winkelwagen | EWaves" },
      { name: "description", content: "Jouw winkelwagen bij EWaves." },
    ],
  }),
  loader: async () => ({ products: await fetchDbProducts("e-crosser") }),
  component: Winkelwagen,
});

const CRUMBS = [{ label: "Home", to: "/" }, { label: "Winkelwagen" }];
const USPS = [
  { icon: ShieldCheck, label: "Veilig afrekenen" },
  { icon: RotateCcw, label: "14 dagen bedenktijd" },
  { icon: Truck, label: "Bezorging NL / BE / DE" },
  { icon: Wrench, label: "Eigen werkplaats" },
];

function Winkelwagen() {
  const { detailed, total, setQty, remove, clear, count } = useCart();
  const discount = useDiscount();
  const catalog = useDbProducts("e-crosser", Route.useLoaderData()?.products);
  const popular = popularProducts(catalog ?? [], 4);
  const finalTotal = Math.max(0, Math.round((total - (discount.applied?.amount ?? 0)) * 100) / 100);

  if (count === 0) {
    return (
      <Layout>
        <div className="ewaves-theme ec-overview ec-shop has-backdrop">
          <EcBackdrop />
          <EcPageHero breadcrumbs={CRUMBS} eyebrow="Winkelwagen" title="Jouw bestelling" accent="bestelling" usps={USPS} />
          <div className="ec-container">
            <div className="ec-empty" data-testid="cart-empty">
              <div className="ec-status-icon"><ShoppingCart /></div>
              <p>Je winkelwagen is leeg.</p>
              <div className="ec-empty-actions">
                <Link to="/e-crossers" className="ec-action"><span>Bekijk e-crossers <ArrowUpRight aria-hidden="true" /></span></Link>
                <Link to="/onderdelen" className="ec-action ec-outline"><span>Bekijk onderdelen</span></Link>
              </div>
            </div>
          </div>
          {popular.length > 0 && (
            <section className="ec-section ec-cart-popular mt-16" aria-labelledby="cart-popular-heading">
              <div className="ec-container">
                <SectionHead id="cart-popular-heading" eyebrow="Populair & nieuw binnen" title="Uit onze showroom" accent="showroom" action={<MoreLink href="/e-crossers">Alle e-crossers</MoreLink>} />
                <div className="ec-model-grid is-four">
                  {popular.map((p) => <ECrosserModelCard key={p.slug} product={p} />)}
                </div>
              </div>
            </section>
          )}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop">
        <EcPageHero breadcrumbs={CRUMBS} eyebrow="Winkelwagen" title="Jouw bestelling" accent="bestelling" usps={USPS} />
        <div className="ec-container">
          <div className="ec-shop-grid">
            <div className="ec-shop-main">
              <div className="ec-category-heading !mb-0">
                <div><h2>Producten</h2><p>{count} {count === 1 ? "artikel" : "artikelen"}</p></div>
              </div>
              <ul className="ec-cart-lines">
                {detailed.map((i) => {
                  const colorImg = i.options?.colorId
                    ? i.product.colors?.find((c) => c.id === i.options?.colorId)?.image
                    : undefined;
                  const img =
                    colorImg ||
                    i.product.imageUrl ||
                    i.product.gallery?.[0] ||
                    getProductImage(i.product.slug, i.product.brand);
                  return (
                    <li key={i.slug} className="ec-cart-line">
                      <div className="ec-cart-thumb">
                        <Placeholder aspect="size-full" className="ec-card-photo" src={img} alt={i.product.name} sizes="112px" widths={THUMB_WIDTHS} imageClassName="object-contain" />
                      </div>
                      <div className="ec-cart-info">
                        <p className="ec-eyebrow">{i.product.brand}</p>
                        {i.product.productType && !isBikeType(i.product.productType) ? (
                          <Link to="/onderdeel/$slug" params={{ slug: i.slug }} className="ec-cart-name">
                            {i.product.name}
                          </Link>
                        ) : (
                          <Link to="/e-crossers/$slug" params={{ slug: i.slug }} className="ec-cart-name">
                            {i.product.name}
                          </Link>
                        )}
                        {i.options?.reservation ? (
                          <p className="ec-cart-unit">
                            Aanbetaling {formatPrice(lineUnitPrice(i.product.price, i.options))} · restbedrag {formatPrice(i.product.price + (i.options.withPlate ? PLATE_FEE : 0) - lineUnitPrice(i.product.price, i.options))} bij ophalen
                          </p>
                        ) : (
                          <p className="ec-cart-unit">
                            {formatPrice(i.product.price)}
                            {i.options?.withPlate && <span> + {formatPrice(PLATE_FEE)} kenteken</span>}
                          </p>
                        )}
                        {i.options && (i.options.reservation || i.options.colorLabel || typeof i.options.withPlate === "boolean" || i.options.fulfillment) && (
                          <div className="ec-tags">
                            {i.options.reservation && <span>Reservering</span>}
                            {i.options.colorLabel && <span>Kleur: {i.options.colorLabel}</span>}
                            {typeof i.options.withPlate === "boolean" && <span>{i.options.withPlate ? "Mét kenteken" : "Zonder kenteken"}</span>}
                            {i.options.fulfillment && <span>{i.options.fulfillment === "deliver" ? "Bezorgen" : "Ophalen"}</span>}
                          </div>
                        )}
                      </div>
                      <div className="ec-cart-controls">
                        <div className="ec-detail-qty is-sm" role="group" aria-label={`Aantal ${i.product.name}`}>
                          <button type="button" onClick={() => setQty(i.slug, i.qty - 1)} aria-label="Minder"><Minus aria-hidden="true" /></button>
                          <output aria-live="polite">{i.qty}</output>
                          <button type="button" onClick={() => setQty(i.slug, i.qty + 1)} aria-label="Meer"><Plus aria-hidden="true" /></button>
                        </div>
                        <div className="ec-cart-total">{formatPrice(lineUnitPrice(i.product.price, i.options) * i.qty)}</div>
                        <button type="button" onClick={() => remove(i.slug)} className="ec-icon-btn" aria-label="Verwijder">
                          <Trash2 />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link to="/e-crossers" className="ec-detail-back !mt-0 !px-0"><ArrowLeft aria-hidden="true" />Verder winkelen</Link>
                <button type="button" onClick={clear} className="ec-text-btn">
                  Winkelwagen leegmaken
                </button>
              </div>
            </div>

            <aside className="ec-shop-aside ec-summary ec-sticky" aria-labelledby="cart-summary-title">
              <h2 id="cart-summary-title" className="ec-bar-heading">Overzicht</h2>
              <DiscountBox className="ec-summary-block" applied={discount.applied} error={discount.error} loading={discount.loading} onApply={discount.apply} onRemove={discount.remove} />
              <dl className="ec-summary-rows ec-summary-block">
                <div><dt>Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
                {discount.applied && (
                  <div data-testid="discount-row"><dt>Korting ({discount.applied.code})</dt><dd className="is-accent">−{formatEur(discount.applied.amount)}</dd></div>
                )}
                <div><dt>Verzendkosten</dt><dd className="is-accent">Op afspraak</dd></div>
              </dl>
              <div className="ec-summary-total ec-summary-block">
                <span>Totaal incl. BTW</span>
                <strong data-testid="cart-total">{formatPrice(finalTotal)}</strong>
              </div>
              <p className="mt-1 text-right text-[11px] text-header-muted">Incl. BTW</p>
              <div className="mt-6 grid gap-3">
                <Link to="/checkout" className="ec-action ec-full">
                  <span>Doorgaan naar checkout <ArrowRight aria-hidden="true" /></span>
                </Link>
                <CallbackButton source="winkelwagen" variant="outline" className="ec-full" />
              </div>
              <p className="ec-summary-note">
                Liever even sparren? We bellen je terug, geen aanbetaling, geen verplichting.
              </p>
              <p className="ec-summary-note">
                Veilig afrekenen, we nemen contact op om bezorging af te stemmen.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}
