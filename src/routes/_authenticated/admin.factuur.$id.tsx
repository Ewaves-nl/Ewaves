import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { useSiteContent } from "@/lib/site-content";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/factuur/$id")({
  component: InvoicePage,
});

function InvoicePage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const content = useSiteContent();
  const [order, setOrder] = useState<any | null>(null);

  useEffect(() => {
    supabase.from("orders").select("*").eq("id", id).maybeSingle().then(({ data }) => setOrder(data));
  }, [id]);

  if (!order) return <div className="p-10 text-foreground/60">Bestelling laden…</div>;

  const items: any[] = Array.isArray(order.items) ? order.items : [];
  const totalIncl = Number(order.total);
  const btw = +(totalIncl - totalIncl / 1.21).toFixed(2);
  const excl = +(totalIncl - btw).toFixed(2);
  const c = content.company;

  return (
    <div className="min-h-screen bg-muted/20 print:bg-white invoice-print-root">
      <div className="mx-auto max-w-[210mm] px-4 py-6 print:p-0">
        <div className="flex items-center justify-between mb-4 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/admin/bestellingen" })}>
            <ArrowLeft className="w-4 h-4" /> Terug naar bestellingen
          </Button>
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="w-4 h-4" /> Print / Opslaan als PDF
          </Button>
        </div>

        <div className="bg-white text-black shadow-xl print:shadow-none rounded-lg print:rounded-none overflow-hidden">
          {/* Brand bar */}
          <div className="h-2 bg-gradient-to-r from-[#FF6B00] to-[#FF9B3D]" />

          <div className="p-10 print:p-12">
            {/* Header */}
            <div className="flex justify-between items-start mb-10">
              <div>
                <div className="font-display text-4xl font-bold tracking-tight">
                  E<span className="text-[#FF6B00]">Waves</span>
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 mt-1">
                  {c.tagline}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-[0.2em] text-neutral-500">Factuur</div>
                <div className="font-mono text-lg font-semibold mt-1">{order.order_number}</div>
                <div className="text-sm text-neutral-600 mt-1">
                  {new Date(order.created_at).toLocaleDateString("nl-NL", {
                    day: "2-digit", month: "long", year: "numeric",
                  })}
                </div>
              </div>
            </div>

            {/* Addresses */}
            <div className="grid grid-cols-2 gap-8 mb-10">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">Van</div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-sm text-neutral-700 leading-relaxed">
                  {c.address_line1}<br />
                  {c.postal_code} {c.city}<br />
                  {c.country}<br />
                  {c.email} · {c.phone}
                </div>
                {(c.kvk || c.btw) && (
                  <div className="text-xs text-neutral-600 mt-2 space-y-0.5">
                    {c.kvk && <div>KvK: {c.kvk}</div>}
                    {c.btw && <div>BTW: {c.btw}</div>}
                  </div>
                )}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">Factuur aan</div>
                <div className="font-semibold">{order.customer_name}</div>
                <div className="text-sm text-neutral-700 leading-relaxed">
                  {order.billing_address}<br />
                  {order.billing_postal_code} {order.billing_city}<br />
                  {order.billing_country}<br />
                  {order.customer_email}<br />
                  {order.customer_phone}
                </div>
              </div>
            </div>

            {/* Items */}
            <table className="w-full text-sm mb-8">
              <thead>
                <tr className="border-b-2 border-neutral-900">
                  <th className="text-left py-2 text-[10px] uppercase tracking-[0.2em] text-neutral-500">Omschrijving</th>
                  <th className="text-right py-2 text-[10px] uppercase tracking-[0.2em] text-neutral-500 w-16">Aantal</th>
                  <th className="text-right py-2 text-[10px] uppercase tracking-[0.2em] text-neutral-500 w-28">Prijs</th>
                  <th className="text-right py-2 text-[10px] uppercase tracking-[0.2em] text-neutral-500 w-28">Totaal</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i} className="border-b border-neutral-200">
                    <td className="py-3">{it.name}{it.variant ? <span className="text-neutral-500"> — {it.variant}</span> : null}</td>
                    <td className="py-3 text-right">{it.quantity}</td>
                    <td className="py-3 text-right">{formatPrice(Number(it.price))}</td>
                    <td className="py-3 text-right">{formatPrice(Number(it.price) * Number(it.quantity))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-72 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-neutral-600">Subtotaal (excl. BTW)</span>
                  <span>{formatPrice(excl)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-600">BTW 21%</span>
                  <span>{formatPrice(btw)}</span>
                </div>
                <div className="flex justify-between py-3 border-t-2 border-neutral-900 mt-2 font-semibold text-base">
                  <span>Totaal</span>
                  <span>{formatPrice(totalIncl)}</span>
                </div>
                <div className="text-xs text-neutral-500 mt-2 capitalize">
                  Betaalmethode: {order.payment_method}
                </div>
              </div>
            </div>

            {order.notes && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">Notities</div>
                <div className="text-sm text-neutral-700">{order.notes}</div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-neutral-200 text-xs text-neutral-500 flex justify-between">
              <div>Bedankt voor je bestelling bij {c.name}.</div>
              <div>{c.email} · {c.phone}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          body { background: white !important; }
          aside, nav { display: none !important; }
          .invoice-print-root { position: fixed; inset: 0; width: 100%; z-index: 9999; background: white; overflow: visible; }
        }
      `}</style>
    </div>
  );
}
