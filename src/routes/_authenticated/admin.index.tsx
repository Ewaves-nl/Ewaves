import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { ShoppingBag, Mail, Package, Euro, AlertTriangle, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
} from "recharts";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({
    orders: 0, messages: 0, products: 0, revenue: 0,
    pending: 0, lowStock: 0, faqs: 0, reviews: 0,
  });
  const [recent, setRecent] = useState<any[]>([]);
  const [revenueSeries, setRevenueSeries] = useState<{ day: string; orders: number; revenue: number }[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<{ name: string; value: number }[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const sinceDays = 30;
      const since = new Date(Date.now() - sinceDays * 86400000).toISOString();
      const [ordersAll, msg, prods, recentO, ordersWindow, lowStock, faqs, reviews] = await Promise.all([
        supabase.from("orders").select("total,status"),
        supabase.from("contact_messages").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id,name,stock", { count: "exact" }),
        supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(8),
        supabase.from("orders").select("created_at,total,status,items").gte("created_at", since),
        supabase.from("products").select("id,name,stock").lte("stock", 2).eq("is_visible", true).order("stock"),
        supabase.from("faqs").select("id", { count: "exact", head: true }),
        supabase.from("testimonials").select("id", { count: "exact", head: true }),
      ]);

      const revenue = (ordersAll.data ?? []).reduce((s, o: any) => s + Number(o.total ?? 0), 0);
      const pending = (ordersAll.data ?? []).filter((o: any) => o.status === "pending").length;

      setStats({
        orders: ordersAll.data?.length ?? 0,
        messages: msg.count ?? 0,
        products: prods.count ?? 0,
        revenue,
        pending,
        lowStock: lowStock.data?.length ?? 0,
        faqs: faqs.count ?? 0,
        reviews: reviews.count ?? 0,
      });
      setRecent(recentO.data ?? []);

      // Build 30 day series
      const byDay = new Map<string, { orders: number; revenue: number }>();
      for (let i = sinceDays - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const k = d.toISOString().slice(0, 10);
        byDay.set(k, { orders: 0, revenue: 0 });
      }
      (ordersWindow.data ?? []).forEach((o: any) => {
        const k = String(o.created_at).slice(0, 10);
        const cur = byDay.get(k) ?? { orders: 0, revenue: 0 };
        cur.orders += 1;
        cur.revenue += Number(o.total ?? 0);
        byDay.set(k, cur);
      });
      setRevenueSeries(Array.from(byDay.entries()).map(([day, v]) => ({
        day: day.slice(5),
        orders: v.orders,
        revenue: Math.round(v.revenue),
      })));

      // Status breakdown
      const statusMap = new Map<string, number>();
      (ordersAll.data ?? []).forEach((o: any) => statusMap.set(o.status, (statusMap.get(o.status) ?? 0) + 1));
      setStatusBreakdown(Array.from(statusMap.entries()).map(([name, value]) => ({ name, value })));

      // Top products by quantity in window
      const counts = new Map<string, { name: string; qty: number }>();
      (ordersWindow.data ?? []).forEach((o: any) => {
        const items = Array.isArray(o.items) ? o.items : [];
        items.forEach((it: any) => {
          const k = it.slug || it.name || "unknown";
          const cur = counts.get(k) ?? { name: it.name || k, qty: 0 };
          cur.qty += Number(it.quantity ?? 1);
          counts.set(k, cur);
        });
      });
      setTopProducts(Array.from(counts.values()).sort((a, b) => b.qty - a.qty).slice(0, 5));

      setStats((s) => ({ ...s, lowStock: lowStock.data?.length ?? 0 }));
    })();
  }, []);

  const cards = [
    { label: "Omzet (totaal)", value: formatPrice(stats.revenue), icon: Euro, accent: "text-brand" },
    { label: "Bestellingen", value: stats.orders, sub: `${stats.pending} open`, icon: ShoppingBag },
    { label: "Producten", value: stats.products, sub: `${stats.lowStock} lage voorraad`, icon: Package },
    { label: "Berichten", value: stats.messages, icon: Mail },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
          <p className="text-sm text-foreground/60 mt-1">Overzicht van afgelopen 30 dagen</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/60">{c.label}</span>
              <c.icon className={`size-4 ${(c as any).accent ?? "text-brand"}`} />
            </div>
            <div className="mt-2 text-2xl font-semibold">{c.value}</div>
            {(c as any).sub && <div className="text-xs text-foreground/50 mt-1">{(c as any).sub}</div>}
          </div>
        ))}
      </div>

      {stats.lowStock > 0 && (
        <Link to="/admin/producten" className="flex items-center gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-4 py-3 text-sm hover:bg-yellow-500/10">
          <AlertTriangle className="size-4 text-yellow-500" />
          <span><b>{stats.lowStock}</b> {stats.lowStock === 1 ? "product heeft" : "producten hebben"} lage voorraad — beheer voorraad →</span>
        </Link>
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Omzet (30 dagen)</h2>
            <TrendingUp className="size-4 text-brand" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--brand))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--brand))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--brand))" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Status verdeling</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBreakdown}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="value" fill="hsl(var(--brand))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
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
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-foreground/60">{new Date(o.created_at).toLocaleDateString("nl-NL")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Top verkochte producten (30d)</h2>
          {topProducts.length === 0 ? (
            <div className="text-sm text-foreground/60">Nog geen data.</div>
          ) : (
            <ul className="space-y-3">
              {topProducts.map((p) => (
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

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    processing: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    shipped: "bg-green-500/10 text-green-600 border-green-500/20",
    cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
  };
  return <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs ${map[status] ?? "bg-muted text-foreground/60 border-border"}`}>{status}</span>;
}
