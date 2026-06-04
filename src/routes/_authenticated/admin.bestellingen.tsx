import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/products";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/bestellingen")({
  component: OrdersPage,
});

const STATUSES = ["pending", "processing", "shipped", "cancelled"] as const;

function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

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
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-foreground/60">Nog geen bestellingen.</td></tr>
            )}
            {orders.map((o) => (
              <>
                <tr key={o.id} className="border-t border-border hover:bg-accent/30 cursor-pointer" onClick={() => setOpenId(openId === o.id ? null : o.id)}>
                  <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
                  <td className="px-4 py-3">{o.customer_name}<div className="text-xs text-foreground/50">{o.customer_email}</div></td>
                  <td className="px-4 py-3">{formatPrice(Number(o.total))}</td>
                  <td className="px-4 py-3 capitalize">{o.payment_method}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                      <SelectTrigger className="w-36 h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-foreground/60">{new Date(o.created_at).toLocaleString("nl-NL")}</td>
                </tr>
                {openId === o.id && (
                  <tr className="bg-muted/20">
                    <td colSpan={6} className="px-4 py-4">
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
                                <span>{it.quantity}× {it.name}</span>
                                <span className="text-foreground/70">{formatPrice(Number(it.price) * Number(it.quantity))}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 flex justify-between border-t border-border pt-2">
                            <span>Subtotaal</span><span>{formatPrice(Number(o.subtotal))}</span>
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
