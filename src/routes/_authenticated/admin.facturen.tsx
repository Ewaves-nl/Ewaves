import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { useSiteContent } from "@/lib/site-content";
import { uploadToBucket } from "@/lib/upload";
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
import {
  Plus, Pencil, Trash2, Copy, Printer, Mail, Search, X, FileText,
  CheckCircle2, Clock, Send, XCircle, ImageIcon, Loader2,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/facturen")({
  component: InvoicesAdmin,
});

const STATUSES = [
  { v: "concept", label: "Concept", icon: Clock, color: "bg-muted text-foreground/70" },
  { v: "verzonden", label: "Verzonden", icon: Send, color: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  { v: "betaald", label: "Betaald", icon: CheckCircle2, color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { v: "geannuleerd", label: "Geannuleerd", icon: XCircle, color: "bg-destructive/15 text-destructive" },
] as const;

type Item = {
  product_name: string;
  quantity: number;
  unit_price: number;
  vat_rate: number;
};

function todayIso() { return new Date().toISOString().slice(0, 10); }
function plusDays(iso: string, days: number) {
  const d = new Date(iso); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10);
}

function InvoicesAdmin() {
  const content = useSiteContent();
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
    const openCount = rows.filter((r) => r.status === "verzonden" || r.status === "concept").length;
    const paidCount = rows.filter((r) => r.status === "betaald").length;
    const revenue = rows
      .filter((r) => r.status === "betaald")
      .reduce((s, r) => s + Number(r.total || 0), 0);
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
      company_logo_url: "",
      payment_instructions: "Gelieve binnen 14 dagen te voldoen op IBAN NL00 XXXX 0000 0000 00 t.n.v. " + company.name + " o.v.v. het factuurnummer.",
      notes: "",
      items: [{ product_name: "", quantity: 1, unit_price: 0, vat_rate: 21 }] as Item[],
    });
  }

  async function startFromOrder(order: any) {
    try {
      const res = await fnFromOrder({ data: { order_id: order.id } });
      toast.success(`Factuur ${res.invoice_number} aangemaakt`);
      setOrderPickerOpen(false);
      await load();
      // open editor for refinement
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
    setEditing({
      ...row,
      items: (items ?? []).map((i) => ({
        product_name: i.product_name,
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
        vat_rate: Number(i.vat_rate),
      })),
    });
  }

  async function confirmDelete() {
    if (!deletingId) return;
    try {
      await fnDelete({ data: { id: deletingId } });
      toast.success("Factuur verwijderd");
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function duplicate(id: string) {
    try {
      const r = await fnDup({ data: { id } });
      toast.success(`Gekopieerd als ${r.invoice_number}`);
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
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
    <div className="p-8 space-y-6">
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

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Totaal" value={stats.total.toString()} />
        <StatCard label="Openstaand" value={stats.openCount.toString()} tone="warn" />
        <StatCard label="Betaald" value={stats.paidCount.toString()} tone="good" />
        <StatCard label="Omzet (betaald)" value={formatPrice(stats.revenue)} tone="good" />
      </div>

      {/* Filters */}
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

      {/* Table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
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
                      <SelectTrigger className={`w-36 h-8 text-xs ${st.color} border-0`}>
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
                      <Button asChild size="icon" variant="ghost" title="PDF / Print">
                        <Link to="/admin/facturen/$id/print" params={{ id: r.id }} target="_blank">
                          <Printer className="w-4 h-4" />
                        </Link>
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

function InvoiceEditor({
  initial, onClose, onSaved, saveFn,
}: {
  initial: any; onClose: () => void; onSaved: () => void;
  saveFn: ReturnType<typeof useServerFn<typeof saveInvoice>>;
}) {
  const [f, setF] = useState<any>(initial);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const totals = useMemo(() => {
    let sub = 0; let vat = 0;
    for (const it of f.items ?? []) {
      const net = Number(it.quantity || 0) * Number(it.unit_price || 0);
      sub += net;
      vat += net * (Number(it.vat_rate || 0) / 100);
    }
    return { sub: Math.round(sub * 100) / 100, vat: Math.round(vat * 100) / 100, total: Math.round((sub + vat) * 100) / 100 };
  }, [f.items]);

  // Group VAT
  const vatGroups = useMemo(() => {
    const g = new Map<number, { base: number; vat: number }>();
    for (const it of f.items ?? []) {
      const rate = Number(it.vat_rate || 0);
      const net = Number(it.quantity || 0) * Number(it.unit_price || 0);
      const entry = g.get(rate) ?? { base: 0, vat: 0 };
      entry.base += net; entry.vat += net * (rate / 100);
      g.set(rate, entry);
    }
    return Array.from(g.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([rate, v]) => ({ rate, base: Math.round(v.base * 100) / 100, vat: Math.round(v.vat * 100) / 100 }));
  }, [f.items]);

  function setItem(i: number, patch: Partial<Item>) {
    setF({ ...f, items: f.items.map((it: Item, idx: number) => idx === i ? { ...it, ...patch } : it) });
  }
  function addItem() {
    setF({ ...f, items: [...(f.items ?? []), { product_name: "", quantity: 1, unit_price: 0, vat_rate: 21 }] });
  }
  function removeItem(i: number) {
    setF({ ...f, items: f.items.filter((_: any, idx: number) => idx !== i) });
  }

  async function uploadLogo(file: File) {
    setUploadingLogo(true);
    const url = await uploadToBucket(file, "product-images");
    setUploadingLogo(false);
    if (url) setF({ ...f, company_logo_url: url });
  }

  async function save() {
    if (!f.customer_name?.trim()) { toast.error("Klantnaam is verplicht"); return; }
    if (!f.items?.length) { toast.error("Voeg minstens één regel toe"); return; }
    setSaving(true);
    try {
      const payload = {
        id: f.isNew ? null : f.id,
        order_id: f.order_id ?? null,
        customer_name: f.customer_name,
        customer_email: f.customer_email || null,
        customer_phone: f.customer_phone || null,
        customer_address: f.customer_address || null,
        customer_postal_code: f.customer_postal_code || null,
        customer_city: f.customer_city || null,
        customer_country: f.customer_country || null,
        company_name: f.company_name || null,
        company_kvk: f.company_kvk || null,
        company_btw: f.company_btw || null,
        company_address: f.company_address || null,
        company_postal_code: f.company_postal_code || null,
        company_city: f.company_city || null,
        company_country: f.company_country || null,
        company_email: f.company_email || null,
        company_phone: f.company_phone || null,
        company_logo_url: f.company_logo_url || null,
        status: f.status,
        issue_date: f.issue_date,
        due_date: f.due_date || null,
        payment_instructions: f.payment_instructions || null,
        notes: f.notes || null,
        items: (f.items as Item[]).map((it) => ({
          product_name: it.product_name,
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price),
          vat_rate: Number(it.vat_rate),
        })),
      };
      const res = await saveFn({ data: payload as any });
      toast.success(`Opgeslagen (${res.invoice_number})`);
      onSaved();
    } catch (e: any) {
      toast.error(e.message ?? "Opslaan mislukt");
    } finally { setSaving(false); }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {f.isNew ? "Nieuwe factuur" : `Factuur ${f.invoice_number} bewerken`}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Company */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Bedrijfsgegevens</h3>
            <div className="flex items-start gap-3">
              <div className="w-20 h-20 rounded-md border border-border bg-muted/30 flex items-center justify-center overflow-hidden">
                {f.company_logo_url
                  ? <img src={f.company_logo_url} alt="Logo" className="object-contain w-full h-full" />
                  : <ImageIcon className="w-6 h-6 text-foreground/30" />}
              </div>
              <label className="text-sm text-brand cursor-pointer hover:underline">
                {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin inline" /> : "Logo uploaden"}
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
              </label>
            </div>
            <F label="Bedrijfsnaam"><Input value={f.company_name ?? ""} onChange={(e) => setF({ ...f, company_name: e.target.value })} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="KvK"><Input value={f.company_kvk ?? ""} onChange={(e) => setF({ ...f, company_kvk: e.target.value })} /></F>
              <F label="BTW"><Input value={f.company_btw ?? ""} onChange={(e) => setF({ ...f, company_btw: e.target.value })} /></F>
            </div>
            <F label="Adres"><Input value={f.company_address ?? ""} onChange={(e) => setF({ ...f, company_address: e.target.value })} /></F>
            <div className="grid grid-cols-3 gap-2">
              <F label="Postcode"><Input value={f.company_postal_code ?? ""} onChange={(e) => setF({ ...f, company_postal_code: e.target.value })} /></F>
              <F label="Plaats"><Input value={f.company_city ?? ""} onChange={(e) => setF({ ...f, company_city: e.target.value })} /></F>
              <F label="Land"><Input value={f.company_country ?? ""} onChange={(e) => setF({ ...f, company_country: e.target.value })} /></F>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <F label="E-mail"><Input value={f.company_email ?? ""} onChange={(e) => setF({ ...f, company_email: e.target.value })} /></F>
              <F label="Telefoon"><Input value={f.company_phone ?? ""} onChange={(e) => setF({ ...f, company_phone: e.target.value })} /></F>
            </div>
          </section>

          {/* Customer + Meta */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Klantgegevens</h3>
            <F label="Klantnaam"><Input value={f.customer_name ?? ""} onChange={(e) => setF({ ...f, customer_name: e.target.value })} /></F>
            <div className="grid grid-cols-2 gap-2">
              <F label="E-mail"><Input type="email" value={f.customer_email ?? ""} onChange={(e) => setF({ ...f, customer_email: e.target.value })} /></F>
              <F label="Telefoon"><Input value={f.customer_phone ?? ""} onChange={(e) => setF({ ...f, customer_phone: e.target.value })} /></F>
            </div>
            <F label="Adres"><Input value={f.customer_address ?? ""} onChange={(e) => setF({ ...f, customer_address: e.target.value })} /></F>
            <div className="grid grid-cols-3 gap-2">
              <F label="Postcode"><Input value={f.customer_postal_code ?? ""} onChange={(e) => setF({ ...f, customer_postal_code: e.target.value })} /></F>
              <F label="Plaats"><Input value={f.customer_city ?? ""} onChange={(e) => setF({ ...f, customer_city: e.target.value })} /></F>
              <F label="Land"><Input value={f.customer_country ?? ""} onChange={(e) => setF({ ...f, customer_country: e.target.value })} /></F>
            </div>

            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60 pt-2">Details</h3>
            <div className="grid grid-cols-3 gap-2">
              <F label="Factuurdatum"><Input type="date" value={f.issue_date ?? ""} onChange={(e) => setF({ ...f, issue_date: e.target.value })} /></F>
              <F label="Vervaldatum"><Input type="date" value={f.due_date ?? ""} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></F>
              <F label="Status">
                <Select value={f.status} onValueChange={(v) => setF({ ...f, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}</SelectContent>
                </Select>
              </F>
            </div>
          </section>
        </div>

        {/* Items */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground/60">Regels</h3>
            <Button size="sm" variant="outline" onClick={addItem}><Plus className="w-3 h-3" /> Regel</Button>
          </div>
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs uppercase text-foreground/60">
                <tr>
                  <th className="text-left px-3 py-2">Omschrijving</th>
                  <th className="text-right px-3 py-2 w-20">Aantal</th>
                  <th className="text-right px-3 py-2 w-32">Prijs (excl)</th>
                  <th className="text-right px-3 py-2 w-20">BTW %</th>
                  <th className="text-right px-3 py-2 w-28">Totaal</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {f.items?.map((it: Item, i: number) => {
                  const net = Number(it.quantity || 0) * Number(it.unit_price || 0);
                  const line = net * (1 + Number(it.vat_rate || 0) / 100);
                  return (
                    <tr key={i} className="border-t border-border">
                      <td className="px-2 py-1"><Input value={it.product_name} onChange={(e) => setItem(i, { product_name: e.target.value })} /></td>
                      <td className="px-2 py-1"><Input type="number" step="0.01" min={0} value={it.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} className="text-right" /></td>
                      <td className="px-2 py-1"><Input type="number" step="0.01" min={0} value={it.unit_price} onChange={(e) => setItem(i, { unit_price: Number(e.target.value) })} className="text-right" /></td>
                      <td className="px-2 py-1"><Input type="number" step="0.5" min={0} max={100} value={it.vat_rate} onChange={(e) => setItem(i, { vat_rate: Number(e.target.value) })} className="text-right" /></td>
                      <td className="px-3 py-2 text-right font-medium">{formatPrice(Math.round(line * 100) / 100)}</td>
                      <td className="px-1"><Button size="icon" variant="ghost" onClick={() => removeItem(i)} className="text-destructive"><X className="w-4 h-4" /></Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <F label="Betaalinstructies">
                <Textarea rows={3} value={f.payment_instructions ?? ""} onChange={(e) => setF({ ...f, payment_instructions: e.target.value })} />
              </F>
              <F label="Notities (intern)">
                <Textarea rows={2} value={f.notes ?? ""} onChange={(e) => setF({ ...f, notes: e.target.value })} />
              </F>
            </div>
            <div className="rounded-md border border-border bg-muted/20 p-4 text-sm space-y-1.5 self-start">
              <div className="flex justify-between"><span className="text-foreground/60">Subtotaal (excl)</span><span>{formatPrice(totals.sub)}</span></div>
              {vatGroups.map((g) => (
                <div key={g.rate} className="flex justify-between text-foreground/70">
                  <span>BTW {g.rate}% over {formatPrice(g.base)}</span><span>{formatPrice(g.vat)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border pt-2 mt-2 font-semibold text-base">
                <span>Totaal</span><span>{formatPrice(totals.total)}</span>
              </div>
              <div className="text-[11px] text-foreground/50 pt-1">Berekeningen worden bij opslaan opnieuw server-side gevalideerd.</div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuleren</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Opslaan…" : "Opslaan"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
