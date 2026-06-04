import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { getProductImage, productImage } from "@/lib/images";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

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
  const [submitted, setSubmitted] = useState(false);

  if (count === 0 && !submitted) {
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

  if (submitted) {
    return (
      <Layout>
        <PageHeader eyebrow="Bedankt" title="Aanvraag ontvangen." />
        <section className="py-20 bg-background">
          <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center rounded-3xl border border-border bg-surface p-12">
            <p className="text-foreground/70">
              We nemen binnen één werkdag persoonlijk contact op om de bestelling, levering
              en eventuele proefrit door te nemen.
            </p>
            <Link to="/" className="mt-8 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
              Terug naar home
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader eyebrow="Winkelwagen" title="Jouw bestelling." />
      <section className="py-16 lg:py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            {detailed.map((i) => (
              <div key={i.slug} className="rounded-2xl border border-border bg-surface p-4 flex gap-4 items-center">
                <div className="w-28 shrink-0">
                  <Placeholder
                    aspect="aspect-square"
                    src={getProductImage(i.product.slug, i.product.brand)}
                    alt={i.product.name}
                    imageClassName={productImage[i.product.slug] ? "object-contain p-2" : "object-cover"}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-foreground/50">{i.product.brand}</div>
                  <Link to="/e-crossers/$slug" params={{ slug: i.slug }} className="font-display text-lg font-semibold hover:text-brand transition">
                    {i.product.name}
                  </Link>
                  <div className="mt-1 text-sm text-foreground/60">{formatPrice(i.product.price)}</div>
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
                  {formatPrice(i.product.price * i.qty)}
                </div>
                <button onClick={() => remove(i.slug)} className="size-9 rounded-full border border-border hover:border-brand hover:text-brand flex items-center justify-center" aria-label="Verwijder">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
            <button onClick={clear} className="text-xs text-foreground/50 hover:text-brand uppercase tracking-wider">
              Winkelwagen leegmaken
            </button>
          </div>

          <aside className="rounded-3xl border border-border bg-surface p-7 h-fit">
            <h2 className="font-display text-xl font-semibold">Overzicht</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-foreground/60">Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-foreground/60">Bezorging</dt><dd className="text-brand">Op afspraak</dd></div>
            </dl>
            <div className="mt-6 pt-6 border-t border-border flex justify-between items-end">
              <span className="text-xs uppercase tracking-wider text-foreground/60">Totaal</span>
              <span className="font-display text-2xl font-semibold">{formatPrice(total)}</span>
            </div>
            <button
              onClick={() => { setSubmitted(true); clear(); }}
              className="mt-6 w-full h-12 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Bestelling aanvragen
            </button>
            <p className="mt-3 text-[11px] text-foreground/50 text-center">
              Wij nemen telefonisch contact op om bezorging en betaling persoonlijk af te stemmen.
            </p>
          </aside>
        </div>
      </section>
    </Layout>
  );
}
