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
import { Printer, Pencil, Trash2, Plus, X, AlertTriangle, Clock, ExternalLink, RefreshCcw, FlaskConical, PhoneCall, Check, Star } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { captureOrderPayment, refreshOrderPayment, requestOrderReview } from "@/lib/order-admin.functions";
import { methodLabel } from "@/lib/payment-methods";
import { isOrderPaid, captureDeadline, daysUntil } from "@/lib/payment-state";
import { isReservation, reservationRemaining, reservationToSchedule } from "@/lib/admin-metrics";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/bestellingen")({
  component: OrdersPage,
});

const STATUS_LABELS: Record<string, string> = {
  pending: "Open",
  authorized: "Geautoriseerd",
  paid: "Betaald",
  processing: "In behandeling",
  shipped: "Verzonden",
  cancelled: "Geannuleerd",
};
const STATUSES = Object.keys(STATUS_LABELS);

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  open: "Open",
  pending: "In afwachting",
  paid: "Betaald",
  failed: "Mislukt",
  canceled: "Geannuleerd",
  expired: "Verlopen",
  authorized: "Geautoriseerd (nog innen)",
};
function formatPaymentStatus(s: string) {
  return PAYMENT_STATUS_LABELS[s] ?? s;
}
function paymentStatusColor(s: string) {
  if (s === "paid") return "text-green-600";
  if (s === "authorized") return "text-amber-600";
  if (s === "failed" || s === "canceled" || s === "expired") return "text-destructive";
  return "text-foreground/60";
}

type Filter = "all" | "paid" | "authorized" | "open" | "failed" | "reservation";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Alles" },
  { id: "paid", label: "Alleen betaald" },
  { id: "authorized", label: "Geautoriseerd" },
  { id: "open", label: "Open" },
  { id: "failed", label: "Mislukt" },
  { id: "reservation", label: "Reserveringen" },
];

/** Payment bucket of an order, used by the filter and the sort order. */
function bucket(o: any): Exclude<Filter, "all" | "reservation"> {
  if (isOrderPaid(o)) return "paid";
  if (o.status === "authorized") return "authorized";
  if (o.status === "cancelled" || ["failed", "canceled", "expired"].includes(o.payment_status ?? "")) return "failed";
  return "open";
}
const WAIT_HOURS = 48;
function waitingForTransfer(o: any): boolean {
  return o.status === "pending" && !o.mollie_payment_id && o.payment_method === "banktransfer"
    && Date.now() - new Date(o.created_at).getTime() > WAIT_HOURS * 3600000;
}
const FOLLOW_UP_DAYS = 14;
/** Failed or cancelled payment in the last two weeks that nobody has called back yet. */
function needsFollowUp(o: any): boolean {
  return bucket(o) === "failed" && !o.followed_up_at && !o.is_test
    && Date.now() - new Date(o.created_at).getTime() < FOLLOW_UP_DAYS * 86400000;
}
function waLink(phone: string | null | undefined): string | null {
  const d = (phone ?? "").replace(/\D/g, "").replace(/^0(?=6)/, "31").replace(/^00/, "");
  return d.length >= 9 ? `https://wa.me/${d}` : null;
}
function itemNames(o: any): string {
  return (Array.isArray(o.items) ? o.items : []).map((i: any) => i?.name).filter(Boolean).join(", ");
}
function daysLeft(o: any): number | null {
  const deadline = captureDeadline(o);
  return deadline ? daysUntil(deadline) : null;
}

function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [capturing, setCapturing] = useState<any | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [showTest, setShowTest] = useState(false);
  const [query, setQuery] = useState("");
  const capture = useServerFn(captureOrderPayment);
  const refresh = useServerFn(refreshOrderPayment);
  const review = useServerFn(requestOrderReview);

  async function load() {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (error) toast.error("Bestellingen laden is niet gelukt.");
    setOrders(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error("Status opslaan is niet gelukt.");
    else { toast.success("Status bijgewerkt"); load(); }
  }

  async function markFollowedUp(o: any) {
    const { error } = await supabase.from("orders").update({ followed_up_at: new Date().toISOString() } as never).eq("id", o.id);
    if (error) toast.error("Opslaan is niet gelukt.");
    else { toast.success("Gemarkeerd als opgevolgd"); load(); }
  }

  async function toggleTest(o: any) {
    const { error } = await supabase.from("orders").update({ is_test: !o.is_test }).eq("id", o.id);
    if (error) toast.error("Opslaan is niet gelukt.");
    else { toast.success(o.is_test ? "Niet meer als test gemarkeerd" : "Gemarkeerd als testbestelling"); load(); }
  }

  async function confirmDelete() {
    if (!deletingId) return;
    const { error } = await supabase.from("orders").delete().eq("id", deletingId);
    if (error) toast.error("Verwijderen is niet gelukt.");
    else { toast.success("Bestelling verwijderd"); load(); }
    setDeletingId(null);
  }

  async function run(fn: typeof capture, o: any) {
    setBusyId(o.id);
    try {
      const r = await fn({ data: { order_id: o.id } });
      if (r.ok) toast.success(r.message); else toast.error(r.message);
    } catch {
      toast.error("Dat is niet gelukt. Probeer het opnieuw.");
    }
    setBusyId(null);
    load();
  }

  const real = orders.filter((o) => showTest || !o.is_test);
  const testCount = orders.filter((o) => o.is_test).length;
  const authorized = real.filter((o) => bucket(o) === "authorized");
  const expiring = authorized.filter((o) => { const d = daysLeft(o); return d !== null && d <= 7; });
  const waiting = real.filter(waitingForTransfer);
  const followUp = orders.filter(needsFollowUp);
  const visible = real
    .filter((o) => filter === "all" || (filter === "reservation" ? isReservation(o) : bucket(o) === filter))
    .filter((o) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return [o.order_number, o.customer_name, o.customer_email, o.customer_phone]
        .some((v) => String(v ?? "").toLowerCase().includes(q));
    })
    // Authorized orders first (they still have to be collected), then newest first.
    .sort((a, b) => Number(bucket(b) === "authorized") - Number(bucket(a) === "authorized"));

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-semibold mb-6">Bestellingen</h1>

      {expiring.length > 0 && (
        <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm" role="alert" data-testid="expiring-warning">
          <div className="flex items-center gap-2 font-semibold text-destructive"><AlertTriangle className="w-4 h-4" /> Autorisatie verloopt binnen 7 dagen</div>
          <ul className="mt-2 space-y-1">
            {expiring.map((o) => (
              <li key={o.id}>
                <span className="font-mono text-xs">{o.order_number}</span> · {o.customer_name} · {formatPrice(Number(o.total))} · nog {Math.max(0, daysLeft(o) ?? 0)} dag(en). Inn de betaling, anders vervalt hij.
              </li>
            ))}
          </ul>
        </div>
      )}

      {followUp.length > 0 && (
        <div className="mb-4 rounded-lg border border-brand/50 bg-brand/10 p-4 text-sm" data-testid="follow-up">
          <div className="flex items-center gap-2 font-semibold"><PhoneCall className="w-4 h-4" /> Afgebroken bestellingen: nog opvolgen ({followUp.length})</div>
          <p className="mt-1 text-foreground/70">Deze klanten wilden bestellen, maar de betaling is niet afgerond. Ze hebben een mail met alternatieven gekregen; een telefoontje sluit vaak alsnog de koop.</p>
          <ul className="mt-3 space-y-2">
            {followUp.map((o) => {
              const wa = waLink(o.customer_phone);
              return (
                <li key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-xs">{o.order_number}</span>
                  <span className="font-medium">{o.customer_name}</span>
                  <span>{itemNames(o) || "—"}</span>
                  <span>{formatPrice(Number(o.total))}</span>
                  <span className="text-foreground/60">{methodLabel(o.payment_method)} · {new Date(o.created_at).toLocaleDateString("nl-NL")}</span>
                  {o.customer_phone && <a className="underline" href={`tel:${String(o.customer_phone).replace(/\s/g, "")}`}>{o.customer_phone}</a>}
                  {wa && <a className="underline" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
                  <a className="underline" href={`mailto:${o.customer_email}`}>Mail</a>
                  <Button size="sm" variant="outline" className="ml-auto" onClick={() => markFollowedUp(o)}><Check className="w-3.5 h-3.5 mr-1" />Opgevolgd</Button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {waiting.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm" data-testid="waiting-transfer">
          <div className="flex items-center gap-2 font-semibold"><Clock className="w-4 h-4" /> Wacht op overboeking (langer dan 48 uur open)</div>
          <ul className="mt-2 space-y-1">
            {waiting.map((o) => (
              <li key={o.id}>
                <span className="font-mono text-xs">{o.order_number}</span> · {o.customer_name} · {formatPrice(Number(o.total))} · {methodLabel(o.payment_method)} · besteld op {new Date(o.created_at).toLocaleDateString("nl-NL")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Button key={f.id} size="sm" variant={filter === f.id ? "default" : "outline"} onClick={() => setFilter(f.id)}>
            {f.label}
            {f.id !== "all" && <span className="ml-1 opacity-70">({real.filter((o) => f.id === "reservation" ? isReservation(o) : bucket(o) === f.id).length})</span>}
          </Button>
        ))}
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek op naam, e-mail, telefoon of ordernummer" className="h-8 w-72" aria-label="Bestellingen zoeken" />
        <label className="ml-auto flex items-center gap-2 text-sm text-foreground/70">
          <input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} />
          Testbestellingen tonen ({testCount})
        </label>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Klant</th>
              <th className="px-4 py-3">Totaal</th>
              <th className="px-4 py-3">Betaalstatus</th>
              <th className="px-4 py-3">Methode</th>
              <th className="px-4 py-3">Betaald op</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Datum</th>
              <th className="px-4 py-3 text-right">Acties</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr><td colSpan={9} className="p-6 text-foreground/60">Geen bestellingen in dit overzicht.</td></tr>
            )}
            {visible.map((o) => (
              <OrderRow
                key={o.id}
                order={o}
                open={openId === o.id}
                busy={busyId === o.id}
                onToggle={() => setOpenId(openId === o.id ? null : o.id)}
                onStatus={(s) => updateStatus(o.id, s)}
                onEdit={() => setEditing(o)}
                onDelete={() => setDeletingId(o.id)}
                onCapture={() => setCapturing(o)}
                onRefresh={() => run(refresh, o)}
                onToggleTest={() => toggleTest(o)}
                onReview={() => run(review, o)}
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

      <AlertDialog open={!!capturing} onOpenChange={(o) => !o && setCapturing(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Betaling innen?</AlertDialogTitle>
            <AlertDialogDescription>
              Het volledige bedrag van {capturing ? formatPrice(Number(capturing.total)) : ""} voor bestelling {capturing?.order_number} wordt geïnd via {methodLabel(capturing?.payment_method)}. Doe dit pas als je de bestelling gaat leveren.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const o = capturing; setCapturing(null); if (o) run(capture, o); }}>
              Betaling innen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
  order: o, open, busy, onToggle, onStatus, onEdit, onDelete, onCapture, onRefresh, onToggleTest, onReview,
}: {
  order: any; open: boolean; busy: boolean; onToggle: () => void; onStatus: (s: string) => void;
  onEdit: () => void; onDelete: () => void; onCapture: () => void; onRefresh: () => void; onToggleTest: () => void; onReview: () => void;
}) {
  const isAuthorized = bucket(o) === "authorized";
  const left = isAuthorized ? daysLeft(o) : null;
  const refunded = Number(o.amount_refunded ?? 0);
  const chargedBack = Number(o.amount_charged_back ?? 0);
  const deadline = isAuthorized ? captureDeadline(o) : null;
  return (
    <>
      <tr className={`border-t border-border hover:bg-accent/30 cursor-pointer${isAuthorized ? " bg-amber-500/5" : ""}`} onClick={onToggle} data-testid={`order-${o.order_number}`}>
        <td className="px-4 py-3 font-mono text-xs">
          {o.order_number}
          {o.is_test && <div className="mt-1 inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide">Test</div>}
        </td>
        <td className="px-4 py-3">{o.customer_name}<div className="text-xs text-foreground/50">{o.customer_email}</div>{o.discount_code && <div className="text-[10px] font-mono text-brand">{o.discount_code}</div>}</td>
        <td className="px-4 py-3 whitespace-nowrap">
          {formatPrice(Number(o.total))}
          {isReservation(o) && (
            <div className={`text-xs ${reservationToSchedule(o) ? "text-brand" : "text-foreground/50"}`}>Reservering · rest {formatPrice(reservationRemaining(o))}</div>
          )}
        </td>
        <td className="px-4 py-3">
          <div className={paymentStatusColor(o.payment_status ?? "")}>
            {o.payment_status ? formatPaymentStatus(o.payment_status) : isOrderPaid(o) ? "Betaald" : "—"}
          </div>
          {left !== null && (
            <div className={`text-xs mt-0.5 ${left <= 7 ? "text-destructive font-semibold" : "text-foreground/60"}`}>
              {left < 0 ? "Autorisatie verlopen" : `Nog ${left} dag(en) om te innen`}
            </div>
          )}
          {refunded > 0 && <div className="text-xs mt-0.5 text-destructive">Terugbetaald {formatPrice(refunded)}</div>}
          {chargedBack > 0 && <div className="text-xs mt-0.5 text-destructive font-semibold">Chargeback {formatPrice(chargedBack)}</div>}
          {o.payment_note && <div className="text-xs mt-0.5 text-destructive font-semibold flex items-start gap-1"><AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{o.payment_note}</div>}
        </td>
        <td className="px-4 py-3">
          <div>{methodLabel(o.payment_method)}</div>
          {o.mollie_payment_id && (
            <a
              href={`https://my.mollie.com/dashboard/payments/${encodeURIComponent(o.mollie_payment_id)}`}
              target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
              className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-brand hover:underline"
            >
              {o.mollie_payment_id} <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </td>
        <td className="px-4 py-3 text-foreground/60 whitespace-nowrap">{o.paid_at ? new Date(o.paid_at).toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" }) : "—"}</td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <Select value={o.status} onValueChange={onStatus}>
            <SelectTrigger className="w-40 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
          </Select>
          {isAuthorized && (
            <Button size="sm" className="mt-2 w-40" disabled={busy} onClick={onCapture} data-testid="capture-button">
              {busy ? "Bezig…" : "Betaling innen (capture)"}
            </Button>
          )}
        </td>
        <td className="px-4 py-3 text-foreground/60 whitespace-nowrap">{new Date(o.created_at).toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</td>
        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-1">
            {o.mollie_payment_id && (
              <Button size="icon" variant="ghost" onClick={onRefresh} disabled={busy} title="Betaalstatus ophalen bij Mollie">
                <RefreshCcw className="w-4 h-4" />
              </Button>
            )}
            {(isOrderPaid(o) || o.status === "shipped") && !o.is_test && (
              <Button size="icon" variant="ghost" onClick={onReview} disabled={busy} title="Vraag de klant om een Google-review (één keer per bestelling)">
                <Star className="w-4 h-4" />
              </Button>
            )}
            <Button size="icon" variant="ghost" onClick={onToggleTest} title={o.is_test ? "Niet meer als test markeren" : "Markeren als testbestelling"} className={o.is_test ? "text-brand" : undefined}>
              <FlaskConical className="w-4 h-4" />
            </Button>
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
          <td colSpan={9} className="px-4 py-4">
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
                <h4 className="font-semibold mt-4 mb-2">Betaling</h4>
                <div className="text-foreground/70 space-y-0.5">
                  <div>Methode: {methodLabel(o.payment_method)}</div>
                  <div>Betaalstatus: {o.payment_status ? formatPaymentStatus(o.payment_status) : "—"}</div>
                  <div>Betaald op: {o.paid_at ? new Date(o.paid_at).toLocaleString("nl-NL") : "—"}</div>
                  {o.authorized_at && <div>Geautoriseerd op: {new Date(o.authorized_at).toLocaleString("nl-NL")}</div>}
                  {deadline && <div>Innen vóór: {deadline.toLocaleDateString("nl-NL")}</div>}
                  <div>Terugbetaald: {formatPrice(refunded)} · Chargeback: {formatPrice(chargedBack)}</div>
                  {o.payment_note && <div className="text-destructive">Notitie: {o.payment_note}</div>}
                </div>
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
  const [items, setItems] = useState<any[]>(Array.isArray(order.items) ? order.items.map((i: any) => ({ ...i, quantity: i.quantity ?? i.qty ?? 1 })) : []);
  const [saving, setSaving] = useState(false);

  const subtotal = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 0), 0);

  function patchItem(i: number, patch: any) {
    setItems(items.map((it, idx) => idx === i ? { ...it, ...patch, ...(patch.quantity !== undefined ? { qty: patch.quantity } : {}) } : it));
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
      // Prices set here are final: "opnieuw betalen" will not replace them with the webshop price.
      items: items.map((it) => ({ ...it, price_locked: true })) as any,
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
