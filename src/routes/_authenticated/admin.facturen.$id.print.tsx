import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { useSignedSrc } from "@/lib/signed-image";
import ewavesLogoAsset from "@/assets/ewaves-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/facturen/$id/print")({
  component: InvoicePrintPage,
});

const STATUS_LABEL: Record<string, string> = {
  concept: "Concept",
  verzonden: "Verzonden",
  betaald: "Betaald",
  gedeeltelijk_betaald: "Gedeeltelijk betaald",
  vervallen: "Vervallen",
  geannuleerd: "Geannuleerd",
};

function InvoicePrintPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [inv, setInv] = useState<any | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const logoSrc = useSignedSrc(inv?.company_logo_url || ewavesLogoAsset.url);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("invoices").select("*").eq("id", id).maybeSingle();
      setInv(data);
      const { data: its } = await supabase.from("invoice_items").select("*").eq("invoice_id", id).order("position");
      setItems(its ?? []);
    })();
  }, [id]);

  if (!inv) return <div className="p-10 text-foreground/60">Factuur laden…</div>;

  const subtotal = Number(inv.subtotal);
  const vatTotal = Number(inv.vat_total);
  const total = Number(inv.total);
  const discountTotal = Number(inv.discount_total || 0);
  const reverseCharge = !!inv.reverse_charge;

  // VAT groups from final line amounts (after all discounts)
  const groups = new Map<number, { base: number; vat: number }>();
  for (const it of items) {
    const rate = Number(it.vat_rate);
    const lineGross = Number(it.line_total); // incl vat
    const lineVat = reverseCharge ? 0 : lineGross - lineGross / (1 + rate / 100);
    const lineNet = lineGross - lineVat;
    const entry = groups.get(rate) ?? { base: 0, vat: 0 };
    entry.base += lineNet; entry.vat += lineVat;
    groups.set(rate, entry);
  }
  const vatRows = Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);

  const hasAnyLineDiscount = items.some((it) =>
    Number(it.discount_percent || 0) > 0 || Number(it.discount_amount || 0) > 0);

  return (
    <div className="min-h-screen bg-muted/20 print:bg-white invoice-print-root">
      <div className="mx-auto max-w-[210mm] px-4 py-6 print:p-0">
        <div className="flex items-center justify-between mb-4 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/admin/facturen" })}>
            <ArrowLeft className="w-4 h-4" /> Terug
          </Button>
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="w-4 h-4" /> Print / Opslaan als PDF
          </Button>
        </div>

        <div className="invoice-sheet bg-white text-black shadow-xl print:shadow-none rounded-lg print:rounded-none overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-[#FF6B00] to-[#FF9B3D]" />
          <div className="invoice-body p-10 print:p-12">

            {/* Header */}
            <div className="flex justify-between items-start mb-10 gap-6">
              <div className="flex items-start gap-4">
                {logoSrc ? (
                  <img src={logoSrc} alt="Logo" className="max-h-16 max-w-[160px] object-contain" />
                ) : (
                  <div className="font-display text-3xl font-bold tracking-tight">
                    {inv.company_name ?? "Bedrijf"}
                  </div>
                )}
                <div>
                  {logoSrc && (
                    <div className="font-semibold text-lg">{inv.company_name}</div>
                  )}
                  <div className="text-sm text-neutral-600 leading-relaxed mt-1">
                    {inv.company_address}<br />
                    {inv.company_postal_code} {inv.company_city}<br />
                    {inv.company_country}
                  </div>
                  <div className="text-xs text-neutral-600 mt-1">
                    {inv.company_email} · {inv.company_phone}
                  </div>
                  {(inv.company_kvk || inv.company_btw) && (
                    <div className="text-xs text-neutral-500 mt-1 space-x-3">
                      {inv.company_kvk && <span>KvK: {inv.company_kvk}</span>}
                      {inv.company_btw && <span>BTW: {inv.company_btw}</span>}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold tracking-tight">FACTUUR</div>
                <div className="font-mono text-base font-semibold mt-2">{inv.invoice_number}</div>
                <div className="text-sm text-neutral-700 mt-3 space-y-0.5">
                  <div><span className="text-neutral-500">Datum:</span> {formatDate(inv.issue_date)}</div>
                  {inv.due_date && <div><span className="text-neutral-500">Vervalt:</span> {formatDate(inv.due_date)}</div>}
                </div>

              </div>
            </div>

            {/* Customer */}
            <div className="mb-8">
              <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">Factuur aan</div>
              <div className="font-semibold">{inv.customer_name}</div>
              <div className="text-sm text-neutral-700 leading-relaxed">
                {inv.customer_address && <>{inv.customer_address}<br /></>}
                {(inv.customer_postal_code || inv.customer_city) && <>{inv.customer_postal_code} {inv.customer_city}<br /></>}
                {inv.customer_country}
              </div>
              <div className="text-xs text-neutral-600 mt-1">
                {inv.customer_email}{inv.customer_email && inv.customer_phone ? " · " : ""}{inv.customer_phone}
              </div>
            </div>

            {inv.header_description && (
              <div className="mb-6 text-sm text-neutral-700">{inv.header_description}</div>
            )}

            {/* Items */}
            <table className="w-full text-sm mb-8">
              <thead>
                <tr className="border-b-2 border-neutral-900 text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  <th className="text-left py-2">Omschrijving</th>
                  <th className="text-right py-2 w-14">Aantal</th>
                  <th className="text-right py-2 w-24">Prijs</th>
                  {hasAnyLineDiscount && <th className="text-right py-2 w-20">Korting</th>}
                  <th className="text-right py-2 w-14">BTW</th>
                  <th className="text-right py-2 w-28">Eindbedrag</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => {
                  const pct = Number(it.discount_percent || 0);
                  const amt = Number(it.discount_amount || 0);
                  const discLabel = pct > 0 && amt > 0
                    ? `${pct}% + €${amt.toFixed(2)}`
                    : pct > 0 ? `${pct}%` : amt > 0 ? `€${amt.toFixed(2)}` : "—";
                  return (
                    <tr key={i} className="border-b border-neutral-200 align-top">
                      <td className="py-3 pr-2">
                        <div>{it.product_name}</div>
                        {it.description && <div className="text-xs text-neutral-500 mt-0.5 whitespace-pre-line">{it.description}</div>}
                      </td>
                      <td className="py-3 text-right">{Number(it.quantity)}</td>
                      <td className="py-3 text-right">{formatPrice(Number(it.unit_price))}</td>
                      {hasAnyLineDiscount && <td className="py-3 text-right text-neutral-600">{discLabel}</td>}
                      <td className="py-3 text-right">{reverseCharge ? "—" : `${Number(it.vat_rate)}%`}</td>
                      <td className="py-3 text-right font-medium">{formatPrice(Number(it.line_total))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end totals-block">
              <div className="w-80 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-neutral-600">Subtotaal (excl. BTW)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between py-1 text-neutral-600">
                    <span>Totale korting</span>
                    <span>− {formatPrice(discountTotal)}</span>
                  </div>
                )}
                {reverseCharge ? (
                  <div className="flex justify-between py-1 text-neutral-600">
                    <span>BTW verlegd</span><span>—</span>
                  </div>
                ) : (
                  vatRows.map(([rate, v]) => (
                    <div key={rate} className="flex justify-between py-1 text-neutral-600">
                      <span>BTW {rate}%</span>
                      <span>{formatPrice(Math.round(v.vat * 100) / 100)}</span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-3 border-t-2 border-neutral-900 mt-2 font-semibold text-base">
                  <span>Te betalen</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {reverseCharge && (
              <div className="mt-6 text-xs text-neutral-600 italic">
                BTW verlegd — de afnemer is verantwoordelijk voor afdracht van BTW conform artikel 12 lid 5 Wet OB 1968.
              </div>
            )}

            {inv.payment_instructions && (
              <div className="mt-10 pt-6 border-t border-neutral-200 pay-block">
                <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2">Betaalinstructies</div>
                <div className="text-sm text-neutral-700 whitespace-pre-line">{inv.payment_instructions}</div>
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-neutral-200 text-xs text-neutral-500 flex justify-between footer-block">
              <div>Bedankt voor uw vertrouwen.</div>
              <div>{inv.company_email} · {inv.company_phone}</div>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          html, body { background: white !important; height: auto !important; }
          aside, nav { display: none !important; }
          .invoice-print-root { position: fixed; inset: 0; width: 100%; z-index: 9999; background: white; overflow: hidden; }
          .invoice-print-root .invoice-sheet { box-shadow: none !important; border-radius: 0 !important; }
          .invoice-print-root .invoice-body {
            padding: 10mm 12mm !important;
            font-size: 11px !important;
            line-height: 1.35 !important;
          }
          .invoice-print-root .invoice-body table { font-size: 10.5px !important; }
          .invoice-print-root .invoice-body table td,
          .invoice-print-root .invoice-body table th { padding-top: 4px !important; padding-bottom: 4px !important; }
          .invoice-print-root .mb-10 { margin-bottom: 6mm !important; }
          .invoice-print-root .mb-8 { margin-bottom: 4mm !important; }
          .invoice-print-root .mb-6 { margin-bottom: 3mm !important; }
          .invoice-print-root .mt-10 { margin-top: 4mm !important; }
          .invoice-print-root .pt-6 { padding-top: 3mm !important; }
          .invoice-print-root .pay-block,
          .invoice-print-root .footer-block,
          .invoice-print-root .totals-block { page-break-inside: avoid; break-inside: avoid; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

    </div>
  );
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("nl-NL", { day: "2-digit", month: "long", year: "numeric" });
  } catch { return iso; }
}
