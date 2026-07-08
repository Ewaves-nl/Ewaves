import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout, PageHeader } from "@/components/site/Layout";
import { getOrderPaymentStatus } from "@/lib/mollie.functions";
import { Check, Clock, XCircle, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/betaling/$orderNumber")({
  head: () => ({
    meta: [
      { title: "Betalingsstatus — EWaves" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentStatus,
});

function PaymentStatus() {
  const { orderNumber } = Route.useParams();
  const fetchStatus = useServerFn(getOrderPaymentStatus);
  const [order, setOrder] = useState<Awaited<ReturnType<typeof getOrderPaymentStatus>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    async function tick() {
      try {
        const r = await fetchStatus({ data: { order_number: orderNumber } });
        if (!alive) return;
        setOrder(r);
        setLoading(false);
        // Poll a few times while payment is still pending — webhook may still be in flight.
        if (r && r.status === "pending" && tries < 6) {
          timer = setTimeout(() => setTries((t) => t + 1), 2500);
        }
      } catch {
        if (alive) setLoading(false);
      }
    }
    tick();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [orderNumber, tries, fetchStatus]);

  const state: "paid" | "pending" | "failed" | "unknown" =
    !order ? "unknown" : order.status === "paid" ? "paid" : order.status === "cancelled" ? "failed" : "pending";

  return (
    <Layout>
      <PageHeader
        eyebrow="Betaling"
        title={
          state === "paid"
            ? "Betaling ontvangen."
            : state === "failed"
              ? "Betaling niet gelukt."
              : "Betaling wordt verwerkt…"
        }
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center rounded-3xl border border-border bg-surface p-12">
          <div className="mx-auto size-14 rounded-full bg-brand/15 text-brand flex items-center justify-center mb-6">
            {loading ? <Loader2 className="size-6 animate-spin" /> : state === "paid" ? <Check className="size-6" /> : state === "failed" ? <XCircle className="size-6" /> : <Clock className="size-6" />}
          </div>
          {loading ? (
            <p className="text-foreground/70">Status ophalen…</p>
          ) : !order ? (
            <p className="text-foreground/70">Bestelling niet gevonden.</p>
          ) : state === "paid" ? (
            <p className="text-foreground/70">
              Bedankt! We hebben je betaling van {formatPrice(order.total)} ontvangen. Je ordernummer is{" "}
              <span className="font-semibold text-foreground">{order.order_number}</span>. Je krijgt zo een
              bevestiging per e-mail op {order.customer_email}.
            </p>
          ) : state === "failed" ? (
            <p className="text-foreground/70">
              De betaling voor bestelling <span className="font-semibold text-foreground">{order.order_number}</span>{" "}
              is niet voltooid. Neem contact op als je hulp nodig hebt of probeer opnieuw af te rekenen.
            </p>
          ) : (
            <p className="text-foreground/70">
              We wachten nog op bevestiging van je bank. Deze pagina ververst automatisch. Ordernummer:{" "}
              <span className="font-semibold text-foreground">{order.order_number}</span>.
            </p>
          )}
          <Link
            to="/"
            className="mt-8 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
          >
            Terug naar home
          </Link>
        </div>
      </section>
    </Layout>
  );
}
