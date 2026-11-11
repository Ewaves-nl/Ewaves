import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout, PageHeader } from "@/components/site/Layout";
import { getOrderPaymentStatus, resumeOrderPayment } from "@/lib/mollie.functions";
import { Check, Clock, XCircle, Loader2, RefreshCcw, Printer } from "lucide-react";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/betaling/$orderNumber")({
  head: () => ({
    meta: [
      { title: "Betalingsstatus — EWaves" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  component: PaymentStatus,
});

const METHOD_LABELS: Record<string, string> = {
  ideal: "iDEAL",
  creditcard: "Creditcard",
  banktransfer: "Overboeking",
  bancontact: "Bancontact",
  klarna: "Klarna",
  paypal: "PayPal",
  applepay: "Apple Pay",
  mollie: "Nog niet gekozen",
};

type Order = NonNullable<Awaited<ReturnType<typeof getOrderPaymentStatus>>>;

function PaymentStatus() {
  const { orderNumber } = Route.useParams();
  const { t: token } = Route.useSearch();
  const fetchStatus = useServerFn(getOrderPaymentStatus);
  const resumePayment = useServerFn(resumeOrderPayment);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [tries, setTries] = useState(0);
  const [resuming, setResuming] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    async function tick() {
      try {
        if (!token) { setLoading(false); return; }
        const r = await fetchStatus({ data: { order_number: orderNumber, token } });
        if (!alive) return;
        setOrder(r);
        setLoading(false);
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
  }, [orderNumber, token, tries, fetchStatus]);

  const state: "paid" | "pending" | "failed" | "unknown" =
    !order ? "unknown" : order.status === "paid" ? "paid" : order.status === "cancelled" ? "failed" : "pending";

  async function handleResume() {
    setResuming(true);
    setResumeError(null);
    try {
      const r = await resumePayment({
        data: { order_number: orderNumber, token, origin: window.location.origin },
      });
      window.location.href = r.checkout_url;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Betaling hervatten mislukt.";
      setResumeError(msg);
      setResuming(false);
    }
  }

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
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12">
            <div className="flex flex-col items-center text-center">
              <div
                className={`mx-auto size-14 rounded-full flex items-center justify-center mb-6 ${
                  state === "paid"
                    ? "bg-emerald-500/15 text-emerald-500"
                    : state === "failed"
                      ? "bg-destructive/15 text-destructive"
                      : "bg-brand/15 text-brand"
                }`}
              >
                {loading ? (
                  <Loader2 className="size-6 animate-spin" />
                ) : state === "paid" ? (
                  <Check className="size-6" />
                ) : state === "failed" ? (
                  <XCircle className="size-6" />
                ) : (
                  <Clock className="size-6" />
                )}
              </div>
              {loading ? (
                <p className="text-foreground/70">Status ophalen…</p>
              ) : !order ? (
                <p className="text-foreground/70">Bestelling niet gevonden.</p>
              ) : state === "paid" ? (
                <p className="text-foreground/70 max-w-xl">
                  Bedankt {order.customer_name.split(" ")[0]}! We hebben je betaling van{" "}
                  <span className="font-semibold text-foreground">{formatPrice(order.total)}</span> ontvangen.
                  Je bevestiging is onderweg naar{" "}
                  <span className="font-semibold text-foreground">{order.customer_email}</span>.
                </p>
              ) : state === "failed" ? (
                <p className="text-foreground/70 max-w-xl">
                  De betaling voor bestelling{" "}
                  <span className="font-semibold text-foreground">{order.order_number}</span> is niet
                  voltooid. Je kunt het opnieuw proberen — er wordt geen dubbele bestelling gemaakt.
                </p>
              ) : (
                <p className="text-foreground/70 max-w-xl">
                  We wachten nog op bevestiging van je bank. Deze pagina ververst automatisch.
                </p>
              )}
            </div>

            {order && (
              <>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <InfoRow label="Ordernummer" value={order.order_number} mono />
                  <InfoRow
                    label="Besteldatum"
                    value={new Date(order.created_at).toLocaleString("nl-NL", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  />
                  <InfoRow
                    label="Betaalmethode"
                    value={
                      order.payment_method
                        ? METHOD_LABELS[order.payment_method] ?? order.payment_method
                        : "—"
                    }
                  />
                  {order.discount_code && order.discount_amount > 0 && (
                    <InfoRow label={`Korting (${order.discount_code})`} value={`−${formatPrice(order.discount_amount)}`} />
                  )}
                  <InfoRow label="Totaal" value={formatPrice(order.total)} />
                </div>

                {order.items && order.items.length > 0 && (
                  <div className="mt-8 rounded-2xl border border-border/60 bg-background/40 divide-y divide-border/60">
                    {order.items.map((it, i) => (
                      <div
                        key={`${it.slug}-${i}`}
                        className="flex items-center justify-between gap-4 px-5 py-4"
                      >
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {it.brand} {it.name}
                          </p>
                          <p className="text-xs text-foreground/60">
                            {it.qty}× {formatPrice(it.price)}
                            {it.options?.withPlate ? " · met kenteken" : ""}
                            {it.options?.colorLabel ? ` · ${it.options.colorLabel}` : ""}
                          </p>
                        </div>
                        <p className="font-semibold whitespace-nowrap">
                          {formatPrice(it.price * it.qty)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {state !== "paid" && (
                  <div className="mt-8">
                    {resumeError && (
                      <p className="text-sm text-destructive mb-3 text-center">{resumeError}</p>
                    )}
                    <button
                      onClick={handleResume}
                      disabled={resuming}
                      className="w-full inline-flex items-center justify-center gap-2 h-14 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand disabled:opacity-60"
                    >
                      {resuming ? (
                        <>
                          <Loader2 className="size-5 animate-spin" /> Bezig…
                        </>
                      ) : (
                        <>
                          <RefreshCcw className="size-5" />{" "}
                          {state === "failed" ? "Opnieuw betalen" : "Betaling hervatten"}
                        </>
                      )}
                    </button>
                    <p className="text-xs text-foreground/50 text-center mt-3">
                      Dezelfde bestelling wordt hergebruikt — er ontstaan geen dubbele orders.
                    </p>
                  </div>
                )}

                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-border hover:bg-accent/40 transition"
                  >
                    Terug naar home
                  </Link>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full border border-border hover:bg-accent/40 transition"
                  >
                    <Printer className="size-4" /> Printen
                  </button>
                </div>
              </>
            )}
          </div>

          <p className="text-center text-xs text-foreground/50 mt-6">
            Bewaar deze pagina — je kunt hier altijd terugkeren om de status te bekijken of je
            betaling te hervatten.
          </p>
        </div>
      </section>
    </Layout>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wider text-foreground/50">{label}</p>
      <p className={`mt-1 font-medium ${mono ? "font-mono text-sm" : ""}`}>{value}</p>
    </div>
  );
}
