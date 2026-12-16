import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSignedSrc } from "@/lib/signed-image";
import { isHostedMedia } from "@/lib/media-available";
/** Brand-kit logo for invoices (orange on transparent, prints well on white). */
const INVOICE_LOGO = "/email-logo.png";
const invoiceLogo = (u?: string | null) => (isHostedMedia(u) ? u : INVOICE_LOGO);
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

const r2 = (n: number) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

function invoiceMoney(n: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0);
}

function computePrintInvoice(items: any[], opts: {
  reverseCharge: boolean;
  invoiceDiscountType: "percent" | "amount";
  invoiceDiscountValue: number;
}) {
  const stage1 = items.map((it, idx) => {
    const quantity = Number(it.quantity || 0);
    const unitPrice = Number(it.unit_price || 0);
    const gross = quantity * unitPrice;
    const afterPct = gross * (1 - Number(it.discount_percent || 0) / 100);
    const net = Math.max(0, afterPct - Number(it.discount_amount || 0));
    return { ...it, idx, gross, net, lineDiscount: gross - net };
  });

  const stage1NetSum = stage1.reduce((sum, it) => sum + it.net, 0);
  let invoiceDiscount = 0;
  if (opts.invoiceDiscountValue > 0 && stage1NetSum > 0) {
    invoiceDiscount = opts.invoiceDiscountType === "percent"
      ? stage1NetSum * (opts.invoiceDiscountValue / 100)
      : Math.min(stage1NetSum, opts.invoiceDiscountValue);
  }

  const factor = stage1NetSum > 0 ? (stage1NetSum - invoiceDiscount) / stage1NetSum : 1;
  let subtotal = 0;
  let vatTotal = 0;
  let discountTotal = 0;

  const computedItems = stage1.map((it) => {
    const finalNet = r2(it.net * factor);
    const lineVat = opts.reverseCharge ? 0 : r2(finalNet * (Number(it.vat_rate || 0) / 100));
    const lineDiscountTotal = r2(it.lineDiscount + (it.net * (1 - factor)));
    const computedLineTotal = r2(finalNet + lineVat);
    subtotal += finalNet;
    vatTotal += lineVat;
    discountTotal += lineDiscountTotal;
    return { ...it, computedLineNet: finalNet, computedLineTotal };
  });

  return {
    items: computedItems,
    subtotal: r2(subtotal),
    vatTotal: r2(vatTotal),
    discountTotal: r2(discountTotal),
    total: r2(subtotal + vatTotal),
  };
}

function InvoicePrintPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [inv, setInv] = useState<any | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const logoSrc = useSignedSrc(invoiceLogo(inv?.company_logo_url));

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("invoices").select("*").eq("id", id).maybeSingle();
      setInv(data);
      const { data: its } = await supabase.from("invoice_items").select("*").eq("invoice_id", id).order("position");
      setItems(its ?? []);
    })();
  }, [id]);

  if (!inv) return <div className="p-10 text-foreground/60">Factuur laden…</div>;

  const reverseCharge = !!inv.reverse_charge;
  const calc = computePrintInvoice(items, {
    reverseCharge,
    invoiceDiscountType: inv.invoice_discount_type === "amount" ? "amount" : "percent",
    invoiceDiscountValue: Number(inv.invoice_discount_value || 0),
  });
  const subtotal = calc.subtotal;
  const vatTotal = calc.vatTotal;
  const total = calc.total;
  const discountTotal = calc.discountTotal;

  // VAT groups from final line amounts (after all discounts)
  const groups = new Map<number, { base: number; vat: number }>();
  for (const it of calc.items) {
    const rate = Number(it.vat_rate);
    const lineGross = Number(it.computedLineTotal); // incl vat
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
                  <th className="text-right py-2 w-24 whitespace-nowrap">Prijs</th>
                  {hasAnyLineDiscount && <th className="text-right py-2 w-20">Korting</th>}
                  <th className="text-right py-2 w-14">BTW</th>
                  <th className="text-right py-2 w-32 whitespace-nowrap">Eindbedrag</th>
                </tr>
              </thead>
              <tbody>
                {calc.items.map((it, i) => {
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
                      <td className="py-3 text-right whitespace-nowrap">{invoiceMoney(Number(it.unit_price))}</td>
                      {hasAnyLineDiscount && <td className="py-3 text-right text-neutral-600">{discLabel}</td>}
                      <td className="py-3 text-right">{reverseCharge ? "—" : `${Number(it.vat_rate)}%`}</td>
                      <td className="py-3 text-right font-medium whitespace-nowrap tabular-nums">{invoiceMoney(Number(it.computedLineTotal))}</td>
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
                  <span>{invoiceMoney(subtotal)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between py-1 text-neutral-600">
                    <span>Totale korting</span>
                    <span>− {invoiceMoney(discountTotal)}</span>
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
                      <span>{invoiceMoney(r2(v.vat))}</span>
                    </div>
                  ))
                )}
                <div className="flex justify-between py-3 border-t-2 border-neutral-900 mt-2 font-semibold text-base">
                  <span>Te betalen</span>
                  <span>{invoiceMoney(total)}</span>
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
