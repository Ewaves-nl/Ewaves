import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { useSiteContent } from "@/lib/site-content";
import { uploadToBucket } from "@/lib/upload";
import { useSignedSrc } from "@/lib/signed-image";
import { isHostedMedia } from "@/lib/media-available";
/** Brand-kit logo for invoices (orange on transparent, prints well on white). */
const INVOICE_LOGO = "/email-logo.png";
const invoiceLogo = (u?: string | null) => (isHostedMedia(u) ? u : INVOICE_LOGO);
import {
  saveInvoice, deleteInvoice, duplicateInvoice, createInvoiceFromOrder,
} from "@/lib/invoices.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Plus, Pencil, Trash2, Copy, Printer, Mail, Search, X, FileText,
  CheckCircle2, Clock, Send, XCircle, ImageIcon, Loader2, Package,
  AlertTriangle, CircleSlash, Save,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/facturen")({
  component: InvoicesAdmin,
});

const STATUSES = [
  { v: "concept", label: "Concept", icon: Clock, color: "bg-muted text-foreground/70" },
  { v: "verzonden", label: "Verzonden", icon: Send, color: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  { v: "betaald", label: "Betaald", icon: CheckCircle2, color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { v: "gedeeltelijk_betaald", label: "Deels betaald", icon: CircleSlash, color: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  { v: "vervallen", label: "Vervallen", icon: AlertTriangle, color: "bg-orange-500/15 text-orange-600 dark:text-orange-400" },
  { v: "geannuleerd", label: "Geannuleerd", icon: XCircle, color: "bg-destructive/15 text-destructive" },
] as const;

const VAT_OPTIONS = [0, 9, 21];

type Item = {
  product_id?: string | null;
  product_name: string;
  description?: string | null;
  quantity: number;
  unit_price: number;
  vat_rate: number;
  discount_percent: number;
  discount_amount: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

function todayIso() { return new Date().toISOString().slice(0, 10); }
function plusDays(iso: string, days: number) {
  const d = new Date(iso); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10);
}

function lineNet(it: Item) {
  const gross = (Number(it.quantity) || 0) * (Number(it.unit_price) || 0);
  const afterPct = gross * (1 - (Number(it.discount_percent) || 0) / 100);
  return { gross, net: Math.max(0, afterPct - (Number(it.discount_amount) || 0)) };
}

function InvoicesAdmin() {
  const content = useSiteContent();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [orderPickerOpen, setOrderPickerOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  const fnSave = useServerFn(saveInvoice);
  const fnDelete = useServerFn(deleteInvoice);
  const fnDup = useServerFn(duplicateInvoice);
  const fnFromOrder = useServerFn(createInvoiceFromOrder);

  if (/^\/admin\/facturen\/[^/]+\/print$/.test(pathname)) {
    return <Outlet />;
  }

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("invoices").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (from && r.issue_date < from) return false;
      if (to && r.issue_date > to) return false;
      if (q) {
        const s = q.toLowerCase();
        if (![r.invoice_number, r.customer_name, r.customer_email].some((x: any) => (x ?? "").toLowerCase().includes(s)))
          return false;
      }
      return true;
    });
  }, [rows, q, statusFilter, from, to]);

  const stats = useMemo(() => {
    const total = rows.length;
    const openCount = rows.filter((r) => ["verzonden", "concept", "gedeeltelijk_betaald", "vervallen"].includes(r.status)).length;
    const paidCount = rows.filter((r) => r.status === "betaald").length;
    const revenue = rows.filter((r) => r.status === "betaald").reduce((s, r) => s + Number(r.total || 0), 0);
    return { total, openCount, paidCount, revenue };
  }, [rows]);

  async function newBlank() {
    const company = content.company;
    setEditing({
      isNew: true,
      status: "concept",
      issue_date: todayIso(),
      due_date: plusDays(todayIso(), 14),
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      customer_address: "",
      customer_postal_code: "",
      customer_city: "",
      customer_country: "Nederland",
      company_name: company.name,
      company_kvk: company.kvk ?? "",
      company_btw: company.btw ?? "",
      company_address: company.address_line1,
      company_postal_code: company.postal_code,
      company_city: company.city,
      company_country: company.country,
      company_email: company.email,
      company_phone: company.phone,
      company_logo_url: INVOICE_LOGO,
      header_description: "",
      reverse_charge: false,
      invoice_discount_type: "percent",
      invoice_discount_value: 0,
      payment_instructions:
        "Gelieve binnen 14 dagen te voldoen op IBAN NL00 XXXX 0000 0000 00 t.n.v. " +
        company.name + " o.v.v. het factuurnummer.",
      notes: "",
      items: [{ product_name: "", description: "", quantity: 1, unit_price: 0, vat_rate: 21, discount_percent: 0, discount_amount: 0 }] as Item[],
    });
  }

  async function startFromOrder(order: any) {
    try {
      const res = await fnFromOrder({ data: { order_id: order.id } });
      toast.success(`Factuur ${res.invoice_number} aangemaakt`);
      setOrderPickerOpen(false);
      await load();
      const { data: inv } = await supabase
        .from("invoices").select("*, invoice_items(*)").eq("id", res.id).maybeSingle();
      if (inv) openEditor(inv);
    } catch (e: any) {
      toast.error(e.message ?? "Kon factuur niet aanmaken");
    }
  }

  async function openEditor(row: any) {
    const { data: items } = await supabase
      .from("invoice_items").select("*").eq("invoice_id", row.id).order("position");
    const c = content.company;
    setEditing({
      ...row,
      company_name: row.company_name || c.name,
      company_kvk: row.company_kvk || c.kvk || "",
      company_btw: row.company_btw || c.btw || "",
      company_address: row.company_address || c.address_line1,
      company_postal_code: row.company_postal_code || c.postal_code,
      company_city: row.company_city || c.city,
      company_country: row.company_country || c.country,
      company_email: row.company_email || c.email,
      company_phone: row.company_phone || c.phone,
      company_logo_url: invoiceLogo(row.company_logo_url),
      items: (items ?? []).map((i: any) => ({
        product_id: i.product_id ?? null,
        product_name: i.product_name,
        description: i.description ?? "",
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
        vat_rate: Number(i.vat_rate),
        discount_percent: Number(i.discount_percent ?? 0),
        discount_amount: Number(i.discount_amount ?? 0),
      })),
    });
  }

  async function confirmDelete() {
    if (!deletingId) return;
    try {
      await fnDelete({ data: { id: deletingId } });
      toast.success("Factuur verwijderd");
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setDeletingId(null); }
  }

  async function duplicate(id: string) {
    try {
      const r = await fnDup({ data: { id } });
      toast.success(`Gekopieerd als ${r.invoice_number}`);
      load();
    } catch (e: any) { toast.error(e.message); }
  }

  async function updateStatus(row: any, status: string) {
    const { error } = await supabase.from("invoices").update({ status }).eq("id", row.id);
    if (error) toast.error(error.message); else { toast.success("Status bijgewerkt"); load(); }
  }

  function emailInvoice(row: any) {
    if (!row.customer_email) { toast.error("Geen e-mailadres bij deze klant"); return; }
    const url = `${window.location.origin}/admin/facturen/${row.id}/print`;
    const subject = encodeURIComponent(`Factuur ${row.invoice_number} — ${content.company.name}`);
    const body = encodeURIComponent(
`Beste ${row.customer_name},

Hierbij ontvangt u factuur ${row.invoice_number} ter waarde van ${formatPrice(Number(row.total))}.
U kunt de factuur bekijken en printen via: ${url}

Met vriendelijke groet,
${content.company.name}`);
    window.location.href = `mailto:${row.customer_email}?subject=${subject}&body=${body}`;
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Facturen</h1>
          <p className="text-sm text-foreground/60">Maak, beheer en verstuur professionele facturen.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setOrderPickerOpen(true)}>
            <FileText className="w-4 h-4" /> Uit bestelling
          </Button>
          <Button onClick={newBlank}><Plus className="w-4 h-4" /> Nieuwe factuur</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Totaal" value={stats.total.toString()} />
        <StatCard label="Openstaand" value={stats.openCount.toString()} tone="warn" />
        <StatCard label="Betaald" value={stats.paidCount.toString()} tone="good" />
        <StatCard label="Omzet (betaald)" value={formatPrice(stats.revenue)} tone="good" />
      </div>

      <div className="rounded-lg border border-border bg-card p-3 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek op nummer, klant of e-mail" className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle statussen</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" />
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" />
        {(q || statusFilter !== "all" || from || to) && (
          <Button variant="ghost" size="sm" onClick={() => { setQ(""); setStatusFilter("all"); setFrom(""); setTo(""); }}>
            <X className="w-4 h-4" /> Wissen
          </Button>
        )}
      </div>

      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr>
              <th className="px-4 py-3">Nummer</th>
              <th className="px-4 py-3">Klant</th>
              <th className="px-4 py-3">Datum</th>
              <th className="px-4 py-3">Vervalt</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Totaal</th>
              <th className="px-4 py-3 text-right">Acties</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="p-6 text-foreground/60">Laden…</td></tr>}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-foreground/60">Geen facturen.</td></tr>
            )}
            {filtered.map((r) => {
              const st = STATUSES.find((s) => s.v === r.status) ?? STATUSES[0];
              const Icon = st.icon;
              return (
                <tr key={r.id} className="border-t border-border hover:bg-accent/30">
                  <td className="px-4 py-3 font-mono text-xs">{r.invoice_number}</td>
                  <td className="px-4 py-3">
                    {r.customer_name}
                    <div className="text-xs text-foreground/50">{r.customer_email}</div>
                  </td>
                  <td className="px-4 py-3 text-foreground/70">{r.issue_date}</td>
                  <td className="px-4 py-3 text-foreground/70">{r.due_date ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Select value={r.status} onValueChange={(s) => updateStatus(r, s)}>
                      <SelectTrigger className={`w-40 h-8 text-xs ${st.color} border-0`}>
                        <span className="flex items-center gap-1.5"><Icon className="w-3 h-3" /><SelectValue /></span>
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(Number(r.total))}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button size="icon" variant="ghost" title="PDF / Print" onClick={() => window.open(`/admin/facturen/${r.id}/print`, "_blank")}>
                        <Printer className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="E-mailen" onClick={() => emailInvoice(r)}>
                        <Mail className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="Dupliceren" onClick={() => duplicate(r.id)}>
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="Bewerken" onClick={() => openEditor(r)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="Verwijderen"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeletingId(r.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <InvoiceEditor
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
          saveFn={fnSave}
        />
      )}

      {orderPickerOpen && (
        <OrderPicker onPick={startFromOrder} onClose={() => setOrderPickerOpen(false)} />
      )}

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Factuur verwijderen?</AlertDialogTitle>
            <AlertDialogDescription>Dit kan niet ongedaan worden gemaakt.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Verwijderen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" }) {
  const toneCls = tone === "good"
    ? "text-emerald-600 dark:text-emerald-400"
    : tone === "warn" ? "text-amber-600 dark:text-amber-400" : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wide text-foreground/50">{label}</div>
      <div className={`mt-1 text-2xl font-semibold font-display ${toneCls}`}>{value}</div>
    </div>
  );
}

function OrderPicker({ onPick, onClose }: { onPick: (o: any) => void; onClose: () => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100)
      .then(({ data }) => setOrders(data ?? []));
  }, []);
  const filtered = orders.filter((o) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return [o.order_number, o.customer_name, o.customer_email].some((x: any) => (x ?? "").toLowerCase().includes(s));
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Kies een bestelling</DialogTitle></DialogHeader>
        <Input placeholder="Zoek bestelling…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="divide-y divide-border border border-border rounded-md max-h-[50vh] overflow-y-auto">
          {filtered.length === 0 && <div className="p-4 text-sm text-foreground/60">Geen bestellingen.</div>}
          {filtered.map((o) => (
            <button key={o.id} onClick={() => onPick(o)}
              className="w-full text-left px-3 py-2.5 hover:bg-accent/40 flex items-center justify-between text-sm">
              <span>
                <span className="font-mono text-xs text-foreground/60">{o.order_number}</span>
                <span className="mx-2">•</span>
                <span>{o.customer_name}</span>
              </span>
              <span className="font-semibold">{formatPrice(Number(o.total))}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProductPicker({ onPick }: { onPick: (p: any) => void }) {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!open || products.length) return;
    supabase.from("products").select("id,name,brand,price,short_description")
      .order("name").limit(500).then(({ data }) => setProducts(data ?? []));
  }, [open]);
  const filtered = products.filter((p) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return [p.name, p.brand].some((x: any) => (x ?? "").toLowerCase().includes(s));
  });
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="icon" variant="ghost" title="Product invoegen" className="h-8 w-8 shrink-0">
          <Package className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-2 border-b border-border">
          <Input autoFocus placeholder="Zoek product…" value={q} onChange={(e) => setQ(e.target.value)} className="h-8" />
        </div>
        <div className="max-h-72 overflow-y-auto">
          {filtered.length === 0 && <div className="p-3 text-xs text-foreground/60">Geen producten.</div>}
          {filtered.map((p) => (
            <button key={p.id} onClick={() => { onPick(p); setOpen(false); setQ(""); }}
              className="w-full text-left px-3 py-2 hover:bg-accent/40 text-sm flex items-center justify-between gap-2">
              <span className="truncate">
                <span className="text-[10px] uppercase text-foreground/40 mr-1">{p.brand}</span>
                {p.name}
              </span>
              <span className="font-mono text-xs text-foreground/70 shrink-0">{formatPrice(Number(p.price))}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function InvoiceEditor({
  initial, onClose, onSaved, saveFn,
}: {
  initial: any; onClose: () => void; onSaved: () => void;
  saveFn: (args: { data: any }) => Promise<any>;
}) {
  const [f, setF] = useState<any>(initial);
  const [saving, setSaving] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const dirtyRef = useRef(false);
  const fRef = useRef(f);
  fRef.current = f;
  const logoSrc = useSignedSrc(invoiceLogo(f.company_logo_url));

  // Stage 1: per-line nets after line discount
  const stage = useMemo(() => {
    const lines = (f.items ?? []).map((it: Item) => {
      const { gross, net } = lineNet(it);
      return { it, gross, net, lineDiscount: gross - net };
    });
    const netSum = lines.reduce((s: number, l: any) => s + l.net, 0);
    return { lines, netSum };
  }, [f.items]);

  const totals = useMemo(() => {
    const value = Number(f.invoice_discount_value || 0);
    let invDiscount = 0;
    if (value > 0 && stage.netSum > 0) {
      invDiscount = f.invoice_discount_type === "percent"
        ? stage.netSum * (value / 100)
        : Math.min(stage.netSum, value);
    }
    const factor = stage.netSum > 0 ? (stage.netSum - invDiscount) / stage.netSum : 1;
    let sub = 0; let vat = 0; let lineDisc = 0;
    const groups = new Map<number, { base: number; vat: number }>();
    for (const l of stage.lines) {
      const finalNet = l.net * factor;
      const v = f.reverse_charge ? 0 : finalNet * (Number(l.it.vat_rate || 0) / 100);
      sub += finalNet; vat += v;
      lineDisc += l.lineDiscount;
      const key = Number(l.it.vat_rate || 0);
      const g = groups.get(key) ?? { base: 0, vat: 0 };
      g.base += finalNet; g.vat += v;
      groups.set(key, g);
    }
    return {
      sub: r2(sub),
      vat: r2(vat),
      total: r2(sub + vat),
      discountTotal: r2(lineDisc + (stage.netSum - sub - lineDisc)), // total korting (regel + factuur)
      invoiceDiscount: r2(invDiscount),
      lineDiscount: r2(lineDisc),
      groups: Array.from(groups.entries()).sort((a, b) => a[0] - b[0])
        .map(([rate, v]) => ({ rate, base: r2(v.base), vat: r2(v.vat) })),
    };
  }, [stage, f.invoice_discount_type, f.invoice_discount_value, f.reverse_charge]);

  function setItem(i: number, patch: Partial<Item>) {
    setF((prev: any) => ({
      ...prev,
      items: prev.items.map((it: Item, idx: number) => idx === i ? { ...it, ...patch } : it),
    }));
    dirtyRef.current = true;
  }
  function addItem() {
    setF((prev: any) => ({
      ...prev,
      items: [...(prev.items ?? []), { product_name: "", description: "", quantity: 1, unit_price: 0, vat_rate: 21, discount_percent: 0, discount_amount: 0 }],
    }));
    dirtyRef.current = true;
  }
  function removeItem(i: number) {
    setF((prev: any) => ({ ...prev, items: prev.items.filter((_: any, idx: number) => idx !== i) }));
    dirtyRef.current = true;
  }

  function pickProduct(i: number, p: any) {
    const grossPrice = Number(p.price || 0);
    // products zijn ingericht als bedragen incl. BTW (zoals in storefront)
    const VAT = 21;
    const unit = r2(grossPrice / (1 + VAT / 100));
    setItem(i, {
      product_id: p.id,
      product_name: p.name,
      description: p.short_description ?? "",
      unit_price: unit,
      vat_rate: VAT,
    });
  }

  async function uploadLogo(file: File) {
    setUploadingLogo(true);
    const url = await uploadToBucket(file, "product-images", { optimize: false });
    setUploadingLogo(false);
    if (url) {
      const next = { ...fRef.current, company_logo_url: url };
      fRef.current = next;
      setF(next);
      dirtyRef.current = true;
      if (!fRef.current.isNew) void save({ silent: true });
    }
  }

  function buildPayload() {
    const cur = fRef.current;
    return {
      id: cur.isNew ? null : cur.id,
      order_id: cur.order_id ?? null,
      customer_name: cur.customer_name,
      customer_email: cur.customer_email || null,
      customer_phone: cur.customer_phone || null,
      customer_address: cur.customer_address || null,
      customer_postal_code: cur.customer_postal_code || null,
      customer_city: cur.customer_city || null,
      customer_country: cur.customer_country || null,
      company_name: cur.company_name || null,
      company_kvk: cur.company_kvk || null,
      company_btw: cur.company_btw || null,
      company_address: cur.company_address || null,
      company_postal_code: cur.company_postal_code || null,
      company_city: cur.company_city || null,
      company_country: cur.company_country || null,
      company_email: cur.company_email || null,
      company_phone: cur.company_phone || null,
      company_logo_url: cur.company_logo_url || null,
      status: cur.status,
      issue_date: cur.issue_date,
      due_date: cur.due_date || null,
      header_description: cur.header_description || null,
      payment_instructions: cur.payment_instructions || null,
      notes: cur.notes || null,
      reverse_charge: !!cur.reverse_charge,
      invoice_discount_type: cur.invoice_discount_type || "percent",
      invoice_discount_value: Number(cur.invoice_discount_value || 0),
      items: (cur.items as Item[]).map((it) => ({
        product_id: it.product_id ?? null,
        product_name: it.product_name,
        description: it.description ?? null,
        quantity: Number(it.quantity),
        unit_price: Number(it.unit_price),
        vat_rate: Number(it.vat_rate),
        discount_percent: Number(it.discount_percent || 0),
        discount_amount: Number(it.discount_amount || 0),
      })),
    };
  }

  async function save({ silent = false }: { silent?: boolean } = {}) {
    const cur = fRef.current;
    if (!cur.customer_name?.trim()) { if (!silent) toast.error("Klantnaam is verplicht"); return null; }
    if (!cur.items?.length) { if (!silent) toast.error("Voeg minstens één regel toe"); return null; }
    if (cur.items.some((it: Item) => !it.product_name?.trim())) {
      if (!silent) toast.error("Alle regels moeten een omschrijving hebben"); return null;
    }
    silent ? setAutoSaving(true) : setSaving(true);
    try {
      const res = await saveFn({ data: buildPayload() as any });
      dirtyRef.current = false;
      setLastSaved(Date.now());
      if (cur.isNew) {
        setF((prev: any) => ({ ...prev, isNew: false, id: res.id, invoice_number: res.invoice_number }));
      }
      if (!silent) { toast.success(`Opgeslagen (${res.invoice_number})`); onSaved(); }
      return res;
    } catch (e: any) {
      if (!silent) toast.error(e.message ?? "Opslaan mislukt");
      else console.warn("Auto-save mislukt:", e?.message);
      return null;
    } finally {
      silent ? setAutoSaving(false) : setSaving(false);
    }
  }

  async function printInvoice() {
    setPrinting(true);
    const printWindow = window.open("about:blank", "_blank");
    const res = await save({ silent: true });
    setPrinting(false);
    if (res?.id && printWindow) printWindow.location.href = `/admin/facturen/${res.id}/print`;
    else {
      printWindow?.close();
      toast.error("Factuur opslaan is mislukt, print niet geopend");
    }
  }

  // Auto-save: alleen voor bestaande facturen, debounce 2s
  useEffect(() => {
    if (f.isNew) return;
    if (!dirtyRef.current) return;
    const t = setTimeout(() => { if (dirtyRef.current) save({ silent: true }); }, 2000);
    return () => clearTimeout(t);
  }, [f]);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-6xl max-h-[94vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {f.isNew ? "Nieuwe factuur" : `Factuur ${f.invoice_number} bewerken`}
            {autoSaving && <span className="text-xs font-normal text-foreground/50 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> opslaan…</span>}
            {!autoSaving && lastSaved && <span className="text-xs font-normal text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><Save className="w-3 h-3" /> opgeslagen</span>}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Company */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Bedrijfsgegevens</h3>
            <div className="flex items-start gap-3">
              <div className="w-20 h-20 rounded-md border border-border bg-muted/30 flex items-center justify-center overflow-hidden">
                {f.company_logo_url
                  ? <img src={logoSrc} alt="Logo" className="object-contain w-full h-full" />
                  : <ImageIcon className="w-6 h-6 text-foreground/30" />}
              </div>
              <label className="text-sm text-brand cursor-pointer hover:underline">
                {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin inline" /> : "Logo uploaden"}
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
              </label>
            </div>
            <F label="Bedrijfsnaam"><Input value={f.company_name ?? ""} onChange={(e) => { setF({ ...f, company_name: e.target.value }); dirtyRef.current = true; }} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="KvK"><Input value={f.company_kvk ?? ""} onChange={(e) => { setF({ ...f, company_kvk: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="BTW"><Input value={f.company_btw ?? ""} onChange={(e) => { setF({ ...f, company_btw: e.target.value }); dirtyRef.current = true; }} /></F>
            </div>
            <F label="Adres"><Input value={f.company_address ?? ""} onChange={(e) => { setF({ ...f, company_address: e.target.value }); dirtyRef.current = true; }} /></F>
            <div className="grid grid-cols-3 gap-2">
              <F label="Postcode"><Input value={f.company_postal_code ?? ""} onChange={(e) => { setF({ ...f, company_postal_code: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Plaats"><Input value={f.company_city ?? ""} onChange={(e) => { setF({ ...f, company_city: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Land"><Input value={f.company_country ?? ""} onChange={(e) => { setF({ ...f, company_country: e.target.value }); dirtyRef.current = true; }} /></F>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <F label="E-mail"><Input value={f.company_email ?? ""} onChange={(e) => { setF({ ...f, company_email: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Telefoon"><Input value={f.company_phone ?? ""} onChange={(e) => { setF({ ...f, company_phone: e.target.value }); dirtyRef.current = true; }} /></F>
            </div>
          </section>

          {/* Customer + Meta */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Klantgegevens</h3>
            <F label="Klantnaam"><Input value={f.customer_name ?? ""} onChange={(e) => { setF({ ...f, customer_name: e.target.value }); dirtyRef.current = true; }} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="E-mail"><Input type="email" value={f.customer_email ?? ""} onChange={(e) => { setF({ ...f, customer_email: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Telefoon"><Input value={f.customer_phone ?? ""} onChange={(e) => { setF({ ...f, customer_phone: e.target.value }); dirtyRef.current = true; }} /></F>
            </div>
            <F label="Adres"><Input value={f.customer_address ?? ""} onChange={(e) => { setF({ ...f, customer_address: e.target.value }); dirtyRef.current = true; }} /></F>
            <div className="grid grid-cols-3 gap-2">
              <F label="Postcode"><Input value={f.customer_postal_code ?? ""} onChange={(e) => { setF({ ...f, customer_postal_code: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Plaats"><Input value={f.customer_city ?? ""} onChange={(e) => { setF({ ...f, customer_city: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Land"><Input value={f.customer_country ?? ""} onChange={(e) => { setF({ ...f, customer_country: e.target.value }); dirtyRef.current = true; }} /></F>
            </div>

            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60 pt-2">Details</h3>
            <div className="grid grid-cols-3 gap-2">
              <F label="Factuurdatum"><Input type="date" value={f.issue_date ?? ""} onChange={(e) => { setF({ ...f, issue_date: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Vervaldatum"><Input type="date" value={f.due_date ?? ""} onChange={(e) => { setF({ ...f, due_date: e.target.value }); dirtyRef.current = true; }} /></F>
              <F label="Status">
                <Select value={f.status} onValueChange={(v) => { setF({ ...f, status: v }); dirtyRef.current = true; }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </F>
            </div>
            <F label="Korte omschrijving (optioneel, bovenaan factuur)">
              <Input value={f.header_description ?? ""} onChange={(e) => { setF({ ...f, header_description: e.target.value }); dirtyRef.current = true; }}
                placeholder="bijv. Reparatie & service week 24" />
            </F>
            <label className="flex items-center gap-2 pt-1 text-sm">
              <Switch checked={!!f.reverse_charge}
                onCheckedChange={(v) => { setF({ ...f, reverse_charge: v }); dirtyRef.current = true; }} />
              <span>BTW verleggingsregeling toepassen (BTW 0%)</span>
            </label>
          </section>
        </div>

        {/* Items */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Regels</h3>
            <Button size="sm" variant="outline" onClick={addItem}><Plus className="w-3 h-3" /> Regel</Button>
          </div>

          {/* Desktop table */}
          <div className="rounded-md border border-border overflow-x-auto hidden md:block">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-muted/30 text-xs uppercase text-foreground/60">
                <tr>
                  <th className="text-left px-3 py-2">Product / Dienst</th>
                  <th className="text-right px-3 py-2 w-20">Aantal</th>
                  <th className="text-right px-3 py-2 w-28">Prijs excl.</th>
                  <th className="text-right px-3 py-2 w-32">Korting</th>
                  <th className="text-right px-3 py-2 w-20">BTW %</th>
                  <th className="text-right px-3 py-2 w-28">Regelbedrag</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {f.items?.map((it: Item, i: number) => {
                  const { net } = lineNet(it);
                  const lineGross = net * (1 + (Number(it.vat_rate) || 0) / 100);
                  return (
                    <Fragment key={i}>
                      <tr className="border-t border-border align-top">
                        <td className="px-2 py-1">
                          <div className="flex gap-1 items-center">
                            <Input value={it.product_name}
                              onChange={(e) => setItem(i, { product_name: e.target.value })}
                              placeholder="Productnaam of dienst" />
                            <ProductPicker onPick={(p) => pickProduct(i, p)} />
                          </div>
                        </td>
                        <td className="px-2 py-1"><Input type="number" step="0.01" min={0} value={it.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} className="text-right" /></td>
                        <td className="px-2 py-1"><Input type="number" step="0.01" min={0} value={it.unit_price} onChange={(e) => setItem(i, { unit_price: Number(e.target.value) })} className="text-right" /></td>
                        <td className="px-2 py-1">
                          <div className="flex gap-1">
                            <Input type="number" step="0.01" min={0}
                              value={(Number(it.discount_amount) || 0) > 0 ? (it.discount_amount ?? 0) : (it.discount_percent ?? 0)}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                const isAmt = (Number(it.discount_amount) || 0) > 0;
                                setItem(i, isAmt ? { discount_amount: v, discount_percent: 0 } : { discount_percent: v, discount_amount: 0 });
                              }}
                              className="text-right" />
                            <Select
                              value={(Number(it.discount_amount) || 0) > 0 ? "amount" : "percent"}
                              onValueChange={(v) => {
                                if (v === "amount") setItem(i, { discount_amount: Number(it.discount_percent) || 0, discount_percent: 0 });
                                else setItem(i, { discount_percent: Number(it.discount_amount) || 0, discount_amount: 0 });
                              }}>
                              <SelectTrigger className="h-9 w-14 px-2"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="percent">%</SelectItem>
                                <SelectItem value="amount">€</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                        <td className="px-2 py-1">
                          <Select value={String(it.vat_rate)} onValueChange={(v) => setItem(i, { vat_rate: Number(v) })}>
                            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {VAT_OPTIONS.map((r) => <SelectItem key={r} value={String(r)}>{r}%</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-3 py-2 text-right font-medium">{formatPrice(r2(lineGross))}</td>
                        <td className="px-1"><Button size="icon" variant="ghost" onClick={() => removeItem(i)} className="text-destructive"><X className="w-4 h-4" /></Button></td>
                      </tr>
                      <tr className="bg-muted/10">
                        <td colSpan={7} className="px-3 pb-2">
                          <Input className="h-8 text-xs" value={it.description ?? ""}
                            onChange={(e) => setItem(i, { description: e.target.value })}
                            placeholder="Omschrijving (optioneel) — zichtbaar op factuur" />
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {f.items?.map((it: Item, i: number) => {
              const { net } = lineNet(it);
              const lineGross = net * (1 + (Number(it.vat_rate) || 0) / 100);
              return (
                <div key={i} className="rounded-md border border-border p-3 space-y-2 bg-card">
                  <div className="flex gap-1 items-center">
                    <Input value={it.product_name} onChange={(e) => setItem(i, { product_name: e.target.value })} placeholder="Product / dienst" />
                    <ProductPicker onPick={(p) => pickProduct(i, p)} />
                    <Button size="icon" variant="ghost" onClick={() => removeItem(i)} className="text-destructive h-9 w-9"><X className="w-4 h-4" /></Button>
                  </div>
                  <Input value={it.description ?? ""} onChange={(e) => setItem(i, { description: e.target.value })} placeholder="Omschrijving" className="text-xs" />
                  <div className="grid grid-cols-3 gap-2">
                    <F label="Aantal"><Input type="number" step="0.01" min={0} value={it.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} /></F>
                    <F label="Prijs excl"><Input type="number" step="0.01" min={0} value={it.unit_price} onChange={(e) => setItem(i, { unit_price: Number(e.target.value) })} /></F>
                    <F label="BTW">
                      <Select value={String(it.vat_rate)} onValueChange={(v) => setItem(i, { vat_rate: Number(v) })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{VAT_OPTIONS.map((r) => <SelectItem key={r} value={String(r)}>{r}%</SelectItem>)}</SelectContent>
                      </Select>
                    </F>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <F label="Korting">
                      <div className="flex gap-1">
                        <Input type="number" step="0.01" min={0}
                          value={(Number(it.discount_amount) || 0) > 0 ? (it.discount_amount ?? 0) : (it.discount_percent ?? 0)}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            const isAmt = (Number(it.discount_amount) || 0) > 0;
                            setItem(i, isAmt ? { discount_amount: v, discount_percent: 0 } : { discount_percent: v, discount_amount: 0 });
                          }} />
                        <Select
                          value={(Number(it.discount_amount) || 0) > 0 ? "amount" : "percent"}
                          onValueChange={(v) => {
                            if (v === "amount") setItem(i, { discount_amount: Number(it.discount_percent) || 0, discount_percent: 0 });
                            else setItem(i, { discount_percent: Number(it.discount_amount) || 0, discount_amount: 0 });
                          }}>
                          <SelectTrigger className="w-14 px-2"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percent">%</SelectItem>
                            <SelectItem value="amount">€</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </F>
                    <F label="Regelbedrag">
                      <div className="h-9 flex items-center justify-end px-3 rounded-md border border-border bg-muted/30 font-medium text-sm">
                        {formatPrice(r2(lineGross))}
                      </div>
                    </F>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <F label="Betaalinstructies">
                <Textarea rows={3} value={f.payment_instructions ?? ""} onChange={(e) => { setF({ ...f, payment_instructions: e.target.value }); dirtyRef.current = true; }} />
              </F>
              <F label="Notities (intern, niet zichtbaar op factuur)">
                <Textarea rows={2} value={f.notes ?? ""} onChange={(e) => { setF({ ...f, notes: e.target.value }); dirtyRef.current = true; }} />
              </F>
            </div>

            <div className="rounded-md border border-border bg-muted/20 p-4 text-sm space-y-2 self-start">
              <div className="grid grid-cols-[1fr_auto_110px] gap-2 items-center">
                <Label className="text-xs">Korting op factuur</Label>
                <Select value={f.invoice_discount_type ?? "percent"}
                  onValueChange={(v) => { setF({ ...f, invoice_discount_type: v }); dirtyRef.current = true; }}>
                  <SelectTrigger className="h-8 w-20"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">%</SelectItem>
                    <SelectItem value="amount">€</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="number" step="0.01" min={0} value={f.invoice_discount_value ?? 0}
                  onChange={(e) => { setF({ ...f, invoice_discount_value: Number(e.target.value) }); dirtyRef.current = true; }}
                  className="h-8 text-right" />
              </div>

              <div className="border-t border-border pt-2 space-y-1.5">
                <Row label="Subtotaal (excl. BTW)" value={formatPrice(totals.sub)} />
                {(totals.lineDiscount > 0 || totals.invoiceDiscount > 0) && (
                  <Row label="Totaal korting" value={`− ${formatPrice(totals.lineDiscount + totals.invoiceDiscount)}`} muted />
                )}
                {f.reverse_charge ? (
                  <Row label="BTW verlegd" value="—" muted />
                ) : (
                  totals.groups.map((g) => (
                    <Row key={g.rate} muted label={`BTW ${g.rate}% over ${formatPrice(g.base)}`} value={formatPrice(g.vat)} />
                  ))
                )}
                <div className="flex justify-between border-t border-border pt-2 mt-1 font-semibold text-base">
                  <span>Eindtotaal {f.reverse_charge ? "(excl. BTW)" : "(incl. BTW)"}</span>
                  <span>{formatPrice(totals.total)}</span>
                </div>
                <div className="text-[11px] text-foreground/50 pt-1">Berekeningen worden bij opslaan server-side gevalideerd.</div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Sluiten</Button>
          {!f.isNew && f.id && (
            <Button variant="outline" onClick={printInvoice} disabled={printing || saving || autoSaving}>
              {printing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />} PDF / Print
            </Button>
          )}
          <Button onClick={() => save()} disabled={saving}>{saving ? "Opslaan…" : "Opslaan"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${muted ? "text-foreground/60" : ""}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
