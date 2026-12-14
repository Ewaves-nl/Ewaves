import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { Euro, Bike, Receipt, PhoneCall, TrendingUp, Wallet, CheckCircle2, ArrowRight } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import {
  type AdminOrder, isSale, isFailed, needsFollowUp, waitingForTransfer, authorizationExpiresSoon, reservationToSchedule,
  periodFigures, monthRange, outstanding, topProducts, reservationRemaining,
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
  const top = useMemo(() => topProducts(all.filter((x) => Date.now() - new Date(x.created_at).getTime() < 30 * 86400000)), [orders]);

  const series = useMemo(() => {
    const days = new Map<string, number>();
    for (let i = 29; i >= 0; i--) days.set(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10), 0);
    for (const x of all.filter(isSale)) {
      const k = String(x.paid_at ?? x.created_at).slice(0, 10);
      if (days.has(k)) days.set(k, (days.get(k) ?? 0) + Number(x.total));
    }
    return [...days.entries()].map(([d, revenue]) => ({ day: d.slice(5), revenue: Math.round(revenue) }));
  }, [orders]);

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

  const recent = all.filter((x) => !x.is_test).slice(0, 8);
  const delta = (a: number, b: number) => (b > 0 ? `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)}% t.o.v. vorige maand` : a > 0 ? "vorige maand: 0" : "nog niets deze maand");
  const cards = [
    { label: "Omzet deze maand", value: formatPrice(thisMonth.revenue), sub: delta(thisMonth.revenue, lastMonth.revenue), icon: Euro },
    { label: "Verkopen deze maand", value: String(thisMonth.sales), sub: `${thisMonth.units} stuks · ${thisMonth.reservations} reservering(en)`, icon: Bike },
    { label: "Gem. orderwaarde", value: formatPrice(thisMonth.avgOrder), sub: `vorige maand ${formatPrice(lastMonth.avgOrder)}`, icon: Receipt },
    { label: "Afgebroken deze maand", value: String(thisMonth.failed), sub: thisMonth.failed ? `${formatPrice(thisMonth.failedValue)} niet binnengekomen` : "geen", icon: PhoneCall },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <p className="text-sm text-foreground/60 mt-1">Alleen echt ontvangen geld telt als omzet. Testbestellingen en afgebroken betalingen tellen niet mee.</p>
      </div>

      <section className="rounded-lg border border-border bg-card p-5" aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="font-semibold mb-3">Vandaag te doen</h2>
        {orders === null ? (
          <p className="text-sm text-foreground/60">Laden…</p>
        ) : todo.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-foreground/70"><CheckCircle2 className="size-4 text-green-600" /> Alles is bijgewerkt. Er staat niets open.</p>
        ) : (
          <ul className="divide-y divide-border">
            {todo.map((t) => (
              <li key={t.key} className="py-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="inline-flex min-w-7 justify-center rounded bg-brand/15 px-2 py-0.5 text-sm font-semibold text-brand">{t.count}</span>
                <span className="font-medium">{t.label}</span>
                <span className="text-sm text-foreground/60 truncate max-w-full">{t.names.slice(0, 3).join(", ")}{t.names.length > 3 ? ` en ${t.names.length - 3} meer` : ""}</span>
                <Link to={t.to} className="ml-auto text-sm text-brand hover:underline inline-flex items-center gap-1">Openen <ArrowRight className="size-3.5" /></Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/60">{c.label}</span>
              <c.icon className="size-4 text-brand" />
            </div>
            <div className="mt-3 text-2xl font-semibold">{c.value}</div>
            <div className="mt-1 text-xs text-foreground/60">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Ontvangen omzet (30 dagen)</h2>
            <TrendingUp className="size-4 text-brand" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--brand))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--brand))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip formatter={(v: number) => formatPrice(v)} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" name="Omzet" stroke="hsl(var(--brand))" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Nog te ontvangen</h2>
            <Wallet className="size-4 text-brand" />
          </div>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-foreground/60">Restbedragen reserveringen</dt>
              <dd className="text-xl font-semibold">{formatPrice(open.reservations)}</dd>
            </div>
            <div>
              <dt className="text-foreground/60">Openstaande overboekingen en betalingen bij afspraak</dt>
              <dd className="text-xl font-semibold">{formatPrice(open.transfers)}</dd>
            </div>
            <div className="pt-2 border-t border-border">
              <dt className="text-foreground/60">Totaal</dt>
              <dd className="text-xl font-semibold text-brand">{formatPrice(open.reservations + open.transfers)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold">Laatste bestellingen</h2>
            <Link to="/admin/bestellingen" className="text-xs text-brand hover:underline">Alles bekijken →</Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-6 text-sm text-foreground/60">Nog geen bestellingen.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
                <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Klant</th><th className="px-4 py-3">Totaal</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Datum</th></tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
                    <td className="px-4 py-3">{o.customer_name}</td>
                    <td className="px-4 py-3">{formatPrice(Number(o.total))}</td>
                    <td className="px-4 py-3"><StatusBadge order={o} /></td>
                    <td className="px-4 py-3 text-foreground/60">{new Date(o.created_at).toLocaleDateString("nl-NL")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Top verkocht (30 dagen)</h2>
          {top.length === 0 ? (
            <div className="text-sm text-foreground/60">Nog geen verkopen in deze periode.</div>
          ) : (
            <ul className="space-y-3">
              {top.map((p) => (
                <li key={p.name} className="flex items-center justify-between text-sm">
                  <span className="truncate">{p.name}</span>
                  <span className="font-semibold text-brand">{p.qty}×</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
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
