import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import { useCart, lineUnitPrice, PLATE_FEE } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { getProductImage, productImage } from "@/lib/images";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CallbackButton } from "@/components/site/CallbackButton";
import { DiscountBox } from "@/components/site/DiscountBox";
import { useDiscount } from "@/lib/use-discount";

export const Route = createFileRoute("/winkelwagen")({
  head: () => ({
    meta: [
      { title: "Winkelwagen — EWaves" },
      { name: "description", content: "Jouw winkelwagen bij EWaves." },
    ],
  }),
  component: Winkelwagen,
});

function Winkelwagen() {
  const { detailed, total, setQty, remove, clear, count } = useCart();
  const discount = useDiscount();
  const finalTotal = Math.max(0, Math.round((total - (discount.applied?.amount ?? 0)) * 100) / 100);

  if (count === 0) {
    return (
      <Layout>
        <PageHeader eyebrow="Winkelwagen" title="Jouw bestelling." />
        <section className="py-20 bg-background">
          <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
            <div className="rounded-3xl border border-border bg-surface p-12">
              <p className="text-foreground/70">Je winkelwagen is leeg.</p>
              <Link
                to="/e-crossers"
                className="mt-6 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
              >
                Bekijk e-crossers
              </Link>
            </div>
          </div>
        </section>
      </Layout>
    );
  }



  return (
    <Layout>
      <PageHeader eyebrow="Winkelwagen" title="Jouw bestelling." />
      <section className="py-16 lg:py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4 min-w-0">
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
              <div key={i.slug} className="rounded-2xl border border-border bg-surface p-4 flex gap-3 sm:gap-4 items-center">
                <div className="w-20 sm:w-28 shrink-0">
                  <Placeholder
                    aspect="aspect-square"
                    src={img}
                    alt={i.product.name}
                    sizes="112px"
                    imageClassName={img ? "object-cover" : "object-cover"}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-foreground/50">{i.product.brand}</div>
                  <Link to="/e-crossers/$slug" params={{ slug: i.slug }} className="font-display text-lg font-semibold hover:text-brand transition">
                    {i.product.name}
                  </Link>
                  <div className="mt-1 text-sm text-foreground/60">
                    {formatPrice(i.product.price)}
                    {i.options?.withPlate && <span className="ml-2 text-foreground/50">+ {formatPrice(PLATE_FEE)} kenteken</span>}
                  </div>
                  {i.options && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {i.options.colorLabel && (
                        <span className="px-2 py-0.5 rounded-full border border-border text-foreground/70">Kleur: {i.options.colorLabel}</span>
                      )}
                      {typeof i.options.withPlate === "boolean" && (
                        <span className="px-2 py-0.5 rounded-full border border-border text-foreground/70">{i.options.withPlate ? "Mét kenteken" : "Zonder kenteken"}</span>
                      )}
                      {i.options.fulfillment && (
                        <span className="px-2 py-0.5 rounded-full border border-border text-foreground/70">{i.options.fulfillment === "deliver" ? "Bezorgen" : "Ophalen"}</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setQty(i.slug, i.qty - 1)} className="size-8 rounded-full border border-border hover:border-brand flex items-center justify-center" aria-label="Minder">
                    <Minus className="size-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                  <button onClick={() => setQty(i.slug, i.qty + 1)} className="size-8 rounded-full border border-border hover:border-brand flex items-center justify-center" aria-label="Meer">
                    <Plus className="size-3" />
                  </button>
                </div>
                <div className="hidden sm:block w-28 text-right font-display font-semibold">
                  {formatPrice(lineUnitPrice(i.product.price, i.options) * i.qty)}
                </div>
                <button onClick={() => remove(i.slug)} className="size-9 rounded-full border border-border hover:border-brand hover:text-brand flex items-center justify-center" aria-label="Verwijder">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
                );
              })}
            <button onClick={clear} className="text-xs text-foreground/50 hover:text-brand uppercase tracking-wider">
              Winkelwagen leegmaken
            </button>
          </div>

          <aside className="rounded-3xl border border-border bg-surface p-7 h-fit">
            <h2 className="font-display text-xl font-semibold">Overzicht</h2>
            <DiscountBox className="mt-5" applied={discount.applied} error={discount.error} loading={discount.loading} onApply={discount.apply} onRemove={discount.remove} />
            <dl className="mt-5 space-y-3 text-sm border-t border-border pt-5">
              <div className="flex justify-between"><dt className="text-foreground/60">Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
              {discount.applied && (
                <div className="flex justify-between" data-testid="discount-row"><dt className="text-foreground/60">Korting ({discount.applied.code})</dt><dd className="text-brand font-semibold">−{formatEur(discount.applied.amount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-foreground/60">Verzendkosten</dt><dd className="text-brand">Op afspraak</dd></div>
            </dl>
            <div className="mt-6 pt-6 border-t border-border flex justify-between items-end">
              <span className="text-xs uppercase tracking-wider text-foreground/60">Totaal incl. BTW</span>
              <span className="font-display text-2xl font-semibold" data-testid="cart-total">{formatPrice(finalTotal)}</span>
            </div>
            <p className="mt-1 text-right text-[11px] text-foreground/50">Incl. BTW</p>
            <Link
              to="/checkout"
              className="mt-6 w-full inline-flex items-center justify-center h-12 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Doorgaan naar checkout
            </Link>
            <CallbackButton source="winkelwagen" variant="outline" className="mt-3 w-full" />
            <p className="mt-3 text-[11px] text-foreground/50 text-center">
              Liever even sparren? We bellen je terug — geen aanbetaling, geen verplichting.
            </p>
            <p className="mt-3 text-[11px] text-foreground/50 text-center">
              Veilig afrekenen — we nemen contact op om bezorging af te stemmen.
            </p>

          </aside>
        </div>
      </section>
    </Layout>
  );
}

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}
