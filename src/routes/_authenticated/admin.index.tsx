import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { Euro, Bike, Wallet, CheckCircle2, ArrowRight } from "lucide-react";
import {
  type AdminOrder, isSale, isFailed, needsFollowUp, waitingForTransfer, authorizationExpiresSoon, reservationToSchedule,
  periodFigures, monthRange, outstanding, reservationRemaining,
} from "@/lib/admin-metrics";
import { productIssues, type CheckableProduct } from "@/lib/product-check";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

type Message = { id: string; name: string; topic: string | null; created_at: string; handled_at: string | null };
type ProductRow = CheckableProduct & { id: string; slug: string };

const STATUS_NL: Record<string, string> = {
  pending: "Open", authorized: "Goedgekeurd", paid: "Betaald", processing: "In behandeling", shipped: "Verzonden", cancelled: "Geannuleerd",
};

function Dashboard() {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [products, setProducts] = useState<ProductRow[]>([]);

  useEffect(() => {
    (async () => {
      const [o, m, p] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("contact_messages").select("id,name,topic,created_at,handled_at").order("created_at", { ascending: false }),
        supabase.from("products").select("id,slug,name,price,old_price,image_url,gallery,power,battery,top_speed,short_description,product_type,is_visible").eq("is_visible", true),
      ]);
      setOrders(((o.data ?? []) as unknown as AdminOrder[]));
      setMessages(((m.data ?? []) as unknown as Message[]));
      setProducts(((p.data ?? []) as unknown as ProductRow[]));
    })();
  }, []);

  const all = orders ?? [];
  const now = new Date();
  const thisMonth = useMemo(() => periodFigures(all, ...monthRange(0, now)), [orders]);
  const lastMonth = useMemo(() => periodFigures(all, ...monthRange(-1, now)), [orders]);
  const open = useMemo(() => outstanding(all), [orders]);

  const todo = useMemo(() => {
    const followUp = all.filter((x) => needsFollowUp(x));
    const unread = messages.filter((x) => !x.handled_at);
    const reservations = all.filter(reservationToSchedule);
    const transfers = all.filter((x) => waitingForTransfer(x));
    const expiring = all.filter((x) => authorizationExpiresSoon(x));
    const badProducts = products.filter((p) => productIssues(p).length > 0);
    return [
      { key: "follow", count: followUp.length, label: "Afgebroken bestellingen terugbellen", to: "/admin/bestellingen", names: followUp.map((x) => `${x.customer_name} (${formatPrice(Number(x.total))})`) },
      { key: "msg", count: unread.length, label: "Berichten en terugbelverzoeken beantwoorden", to: "/admin/berichten", names: unread.map((x) => `${x.name}${x.topic ? ` · ${x.topic}` : ""}`) },
      { key: "res", count: reservations.length, label: "Reserveringen: afspraak voor ophalen plannen", to: "/admin/bestellingen", names: reservations.map((x) => `${x.customer_name} (rest ${formatPrice(reservationRemaining(x))})`) },
      { key: "exp", count: expiring.length, label: "Klarna/in3 innen voordat de autorisatie verloopt", to: "/admin/bestellingen", names: expiring.map((x) => `${x.customer_name} (${formatPrice(Number(x.total))})`) },
      { key: "tr", count: transfers.length, label: "Overboekingen langer dan 48 uur open", to: "/admin/bestellingen", names: transfers.map((x) => `${x.customer_name} (${formatPrice(Number(x.total))})`) },
      { key: "prod", count: badProducts.length, label: "Producten met ontbrekende of foute gegevens", to: "/admin/producten", names: badProducts.map((p) => p.name) },
    ].filter((t) => t.count > 0);
  }, [orders, messages, products]);

  const recent = all.filter((x) => !x.is_test).slice(0, 6);
  const delta = (a: number, b: number) => (b > 0 ? `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)}% t.o.v. vorige maand` : a > 0 ? "vorige maand: 0" : "nog niets deze maand");
  const cards = [
    { label: "Omzet deze maand", value: formatPrice(thisMonth.revenue), sub: delta(thisMonth.revenue, lastMonth.revenue), icon: Euro },
    { label: "Verkopen deze maand", value: String(thisMonth.sales), sub: thisMonth.reservations ? `waarvan ${thisMonth.reservations} reservering(en)` : `vorige maand ${lastMonth.sales}`, icon: Bike },
    { label: "Nog te ontvangen", value: formatPrice(open.reservations + open.transfers), sub: "restbedragen en open overboekingen", icon: Wallet },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl">
      <h1 className="font-display text-2xl font-semibold">Dashboard</h1>

      <section className="rounded-lg border border-border bg-card p-4" aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="font-semibold mb-2">Vandaag te doen</h2>
        {orders === null ? (
          <p className="text-sm text-foreground/60">Laden…</p>
        ) : todo.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-foreground/70"><CheckCircle2 className="size-4 text-green-600" /> Er staat niets open.</p>
        ) : (
          <ul className="divide-y divide-border">
            {todo.map((t) => (
              <li key={t.key} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="inline-flex min-w-7 justify-center rounded bg-brand/15 px-2 py-0.5 text-sm font-semibold text-brand">{t.count}</span>
                <span className="font-medium">{t.label}</span>
                <span className="text-sm text-foreground/60 truncate max-w-full">{t.names.slice(0, 3).join(", ")}{t.names.length > 3 ? ` en ${t.names.length - 3} meer` : ""}</span>
                <Link to={t.to} className="ml-auto text-sm text-brand hover:underline inline-flex items-center gap-1">Openen <ArrowRight className="size-3.5" /></Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/60">{c.label}</span>
              <c.icon className="size-4 text-brand" />
            </div>
            <div className="mt-2 text-2xl font-semibold">{c.value}</div>
            <div className="mt-1 text-xs text-foreground/60">{c.sub}</div>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">Laatste bestellingen</h2>
          <Link to="/admin/bestellingen" className="text-xs text-brand hover:underline">Alle bestellingen</Link>
        </div>
        {recent.length === 0 ? (
          <div className="p-4 text-sm text-foreground/60">Nog geen bestellingen.</div>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {recent.map((o) => (
                <tr key={o.id} className="border-t border-border first:border-t-0">
                  <td className="px-4 py-2">{o.customer_name}</td>
                  <td className="px-4 py-2 tabular-nums">{formatPrice(Number(o.total))}</td>
                  <td className="px-4 py-2"><StatusBadge order={o} /></td>
                  <td className="px-4 py-2 text-foreground/60 text-right">{new Date(o.created_at).toLocaleDateString("nl-NL")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function StatusBadge({ order }: { order: AdminOrder }) {
  const status = isSale(order) && order.status === "pending" ? "paid" : order.status;
  const cls = isFailed(order) ? "bg-red-500/10 text-red-600 border-red-500/20"
    : isSale(order) ? "bg-green-500/10 text-green-600 border-green-500/20"
    : status === "authorized" ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
    : "bg-muted text-foreground/60 border-border";
  return <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs ${cls}`}>{STATUS_NL[status] ?? status}</span>;
}
