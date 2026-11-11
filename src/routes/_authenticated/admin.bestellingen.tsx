import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Printer, Pencil, Trash2, Plus, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/bestellingen")({
  component: OrdersPage,
});

const STATUSES = ["pending", "processing", "shipped", "cancelled"] as const;

const METHOD_LABELS: Record<string, string> = {
  ideal: "iDEAL",
  creditcard: "Creditcard",
  banktransfer: "Overboeking",
  bancontact: "Bancontact",
  klarna: "Klarna",
  paypal: "PayPal",
  applepay: "Apple Pay",
  mollie: "Mollie (nog niet gekozen)",
};
function formatPaymentMethod(m?: string | null) {
  if (!m) return "—";
  return METHOD_LABELS[m] ?? m;
}
const PAYMENT_STATUS_LABELS: Record<string, string> = {
  open: "Open",
  pending: "In afwachting",
  paid: "Betaald",
  failed: "Mislukt",
  canceled: "Geannuleerd",
  expired: "Verlopen",
  authorized: "Geautoriseerd",
};
function formatPaymentStatus(s: string) {
  return PAYMENT_STATUS_LABELS[s] ?? s;
}
function paymentStatusColor(s: string) {
  if (s === "paid" || s === "authorized") return "text-green-600";
  if (s === "failed" || s === "canceled" || s === "expired") return "text-destructive";
  return "text-foreground/60";
}

function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Status bijgewerkt"); load(); }
  }

  async function confirmDelete() {
    if (!deletingId) return;
    const { error } = await supabase.from("orders").delete().eq("id", deletingId);
    if (error) toast.error(error.message);
    else { toast.success("Bestelling verwijderd"); load(); }
    setDeletingId(null);
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-semibold mb-6">Bestellingen</h1>
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Klant</th>
              <th className="px-4 py-3">Totaal</th>
              <th className="px-4 py-3">Betaling</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Datum</th>
              <th className="px-4 py-3 text-right">Acties</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-foreground/60">Nog geen bestellingen.</td></tr>
            )}
            {orders.map((o) => (
              <OrderRow
                key={o.id}
                order={o}
                open={openId === o.id}
                onToggle={() => setOpenId(openId === o.id ? null : o.id)}
                onStatus={(s) => updateStatus(o.id, s)}
                onEdit={() => setEditing(o)}
                onDelete={() => setDeletingId(o.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditOrderDialog
          order={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bestelling verwijderen?</AlertDialogTitle>
            <AlertDialogDescription>
              Dit verwijdert de bestelling permanent. Deze actie kan niet ongedaan worden gemaakt.
            </AlertDialogDescription>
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

function OrderRow({
  order: o, open, onToggle, onStatus, onEdit, onDelete,
}: {
  order: any; open: boolean; onToggle: () => void; onStatus: (s: string) => void;
  onEdit: () => void; onDelete: () => void;
}) {
  return (
    <>
      <tr className="border-t border-border hover:bg-accent/30 cursor-pointer" onClick={onToggle}>
        <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
        <td className="px-4 py-3">{o.customer_name}<div className="text-xs text-foreground/50">{o.customer_email}</div>{o.discount_code && <div className="text-[10px] font-mono text-brand">{o.discount_code}</div>}</td>
        <td className="px-4 py-3">{formatPrice(Number(o.total))}</td>
        <td className="px-4 py-3">
          <div className="capitalize">{formatPaymentMethod(o.payment_method)}</div>
          {o.payment_status && (
            <div className={`text-xs mt-0.5 ${paymentStatusColor(o.payment_status)}`}>
              {formatPaymentStatus(o.payment_status)}
            </div>
          )}
        </td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <Select value={o.status} onValueChange={onStatus}>
            <SelectTrigger className="w-36 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </td>
        <td className="px-4 py-3 text-foreground/60">{new Date(o.created_at).toLocaleString("nl-NL")}</td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-1">
            <Button asChild size="icon" variant="ghost" title="Factuur / Bon printen">
              <Link to="/admin/factuur/$id" params={{ id: o.id }} target="_blank">
                <Printer className="w-4 h-4" />
              </Link>
            </Button>
            <Button size="icon" variant="ghost" onClick={onEdit} title="Bewerken">
              <Pencil className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={onDelete} title="Verwijderen" className="text-destructive hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </td>
      </tr>
      {open && (
        <tr className="bg-muted/20">
          <td colSpan={7} className="px-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Klantgegevens</h4>
                <div>{o.customer_name}</div>
                <div className="text-foreground/70">{o.customer_email}</div>
                <div className="text-foreground/70">{o.customer_phone}</div>
                <div className="mt-3 text-foreground/70">
                  {o.billing_address}<br/>
                  {o.billing_postal_code} {o.billing_city}<br/>
                  {o.billing_country}
                </div>
                {o.notes && <div className="mt-3"><span className="font-semibold">Notities: </span>{o.notes}</div>}
              </div>
              <div>
                <h4 className="font-semibold mb-2">Producten</h4>
                <ul className="space-y-1">
                  {(Array.isArray(o.items) ? o.items : []).map((it: any, i: number) => (
                    <li key={i} className="flex justify-between gap-4">
                      <span>{it.quantity ?? it.qty}× {it.name}</span>
                      <span className="text-foreground/70">{formatPrice(Number(it.price) * Number(it.quantity ?? it.qty))}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-border pt-2">
                  <span>Subtotaal</span><span>{formatPrice(Number(o.subtotal))}</span>
                </div>
                {o.discount_code && (
                  <div className="flex justify-between text-brand">
                    <span>Kortingscode {o.discount_code} ({o.discount_type === "percentage" ? `${Number(o.discount_value)}%` : `€ ${Number(o.discount_value).toFixed(2)}`})</span>
                    <span>−{formatPrice(Number(o.discount_amount))}</span>
                  </div>
                )}
                <div className="flex justify-between text-foreground/70">
                  <span>Verzendkosten</span><span>{Number(o.shipping_cost) > 0 ? formatPrice(Number(o.shipping_cost)) : "Op afspraak"}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Totaal</span><span>{formatPrice(Number(o.total))}</span>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function EditOrderDialog({ order, onClose, onSaved }: { order: any; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    customer_name: order.customer_name ?? "",
    customer_email: order.customer_email ?? "",
    customer_phone: order.customer_phone ?? "",
    billing_address: order.billing_address ?? "",
    billing_postal_code: order.billing_postal_code ?? "",
    billing_city: order.billing_city ?? "",
    billing_country: order.billing_country ?? "Nederland",
    notes: order.notes ?? "",
  });
  const [items, setItems] = useState<any[]>(Array.isArray(order.items) ? order.items.map((i: any) => ({ ...i })) : []);
  const [saving, setSaving] = useState(false);

  const subtotal = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 0), 0);

  function patchItem(i: number, patch: any) {
    setItems(items.map((it, idx) => idx === i ? { ...it, ...patch } : it));
  }
  function addItem() {
    setItems([...items, { name: "", quantity: 1, price: 0 }]);
  }
  function removeItem(i: number) {
    setItems(items.filter((_, idx) => idx !== i));
  }

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("orders").update({
      ...form,
      items: items as any,
      subtotal,
      total: Math.max(0, Math.round((subtotal - Number(order.discount_amount || 0)) * 100) / 100),
    }).eq("id", order.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Bestelling bijgewerkt"); onSaved(); }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bestelling {order.order_number} bewerken</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Naam"><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></Field>
          <Field label="E-mail"><Input value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} /></Field>
          <Field label="Telefoon"><Input value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></Field>
          <Field label="Adres"><Input value={form.billing_address} onChange={(e) => setForm({ ...form, billing_address: e.target.value })} /></Field>
          <Field label="Postcode"><Input value={form.billing_postal_code} onChange={(e) => setForm({ ...form, billing_postal_code: e.target.value })} /></Field>
          <Field label="Plaats"><Input value={form.billing_city} onChange={(e) => setForm({ ...form, billing_city: e.target.value })} /></Field>
          <Field label="Land"><Input value={form.billing_country} onChange={(e) => setForm({ ...form, billing_country: e.target.value })} /></Field>
        </div>

        <Field label="Notities">
          <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Producten</Label>
            <Button size="sm" variant="outline" onClick={addItem}><Plus className="w-3 h-3" /> Toevoegen</Button>
          </div>
          <div className="space-y-2">
            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-[1fr_80px_120px_32px] gap-2 items-center">
                <Input placeholder="Naam" value={it.name ?? ""} onChange={(e) => patchItem(i, { name: e.target.value })} />
                <Input type="number" min={1} value={it.quantity ?? 1} onChange={(e) => patchItem(i, { quantity: Number(e.target.value) })} />
                <Input type="number" step="0.01" value={it.price ?? 0} onChange={(e) => patchItem(i, { price: Number(e.target.value) })} />
                <Button size="icon" variant="ghost" onClick={() => removeItem(i)} className="text-destructive"><X className="w-4 h-4" /></Button>
              </div>
            ))}
          </div>
          <div className="mt-3 text-right text-sm">
            <span className="text-foreground/60 mr-2">Nieuw totaal:</span>
            <span className="font-semibold">{formatPrice(subtotal)}</span>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
