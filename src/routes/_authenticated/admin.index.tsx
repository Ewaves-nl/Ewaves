import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { ShoppingBag, Mail, Package, Euro } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({ orders: 0, messages: 0, products: 0, revenue: 0 });
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const [orders, messages, products, recentOrders] = await Promise.all([
        supabase.from("orders").select("total", { count: "exact" }),
        supabase.from("contact_messages").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
      ]);
      const revenue = (orders.data ?? []).reduce((s, o: any) => s + Number(o.total ?? 0), 0);
      setStats({
        orders: orders.count ?? 0,
        messages: messages.count ?? 0,
        products: products.count ?? 0,
        revenue,
      });
      setRecent(recentOrders.data ?? []);
    })();
  }, []);

  const cards = [
    { label: "Bestellingen", value: stats.orders, icon: ShoppingBag },
    { label: "Omzet", value: formatPrice(stats.revenue), icon: Euro },
    { label: "Producten", value: stats.products, icon: Package },
    { label: "Berichten", value: stats.messages, icon: Mail },
  ];

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-semibold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/60">{c.label}</span>
              <c.icon className="size-4 text-brand" />
            </div>
            <div className="mt-2 text-2xl font-semibold">{c.value}</div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-xl font-semibold mb-4">Laatste bestellingen</h2>
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {recent.length === 0 ? (
          <div className="p-6 text-sm text-foreground/60">Nog geen bestellingen.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Klant</th>
                <th className="px-4 py-3">Totaal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Datum</th>
              </tr>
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
