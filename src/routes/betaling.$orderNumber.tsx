import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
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

  const notFound = !loading && !order;
  const title = notFound
    ? "Bestelling niet gevonden."
    : state === "paid" ? "Betaling ontvangen." : state === "failed" ? "Betaling niet gelukt." : "Betaling wordt verwerkt…";
  const accent = notFound ? "niet gevonden" : state === "paid" ? "ontvangen" : state === "failed" ? "niet gelukt" : "verwerkt";

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop has-backdrop">
        <EcBackdrop />
        <EcPageHero breadcrumbs={[{ label: "Home", to: "/" }, { label: "Betaling" }]} eyebrow="Betaling" title={title} accent={accent} />
        <div className="ec-container">
          <div className="ec-status" data-testid="payment-status">
            <div className={`ec-status-icon${state === "paid" ? " is-success" : state === "failed" ? " is-danger" : ""}`}>
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : state === "paid" ? (
                <Check />
              ) : state === "failed" ? (
                <XCircle />
              ) : (
                <Clock />
              )}
            </div>
            {loading ? (
              <p className="ec-status-text">Status ophalen…</p>
            ) : !order ? (
              <p className="ec-status-text">Bestelling niet gevonden.</p>
            ) : state === "paid" ? (
              <p className="ec-status-text">
                Bedankt {order.customer_name.split(" ")[0]}! We hebben je betaling van{" "}
                <strong>{formatPrice(order.total)}</strong> ontvangen.
                Je bevestiging is onderweg naar{" "}
                <strong>{order.customer_email}</strong>.
              </p>
            ) : state === "failed" ? (
              <p className="ec-status-text">
                De betaling voor bestelling{" "}
                <strong>{order.order_number}</strong> is niet
                voltooid. Je kunt het opnieuw proberen — er wordt geen dubbele bestelling gemaakt.
              </p>
            ) : (
              <p className="ec-status-text">
                We wachten nog op bevestiging van je bank. Deze pagina ververst automatisch.
              </p>
            )}

            {order && (
              <>
                <dl className="ec-info-grid">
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
                </dl>

                {order.items && order.items.length > 0 && (
                  <div className="ec-lines">
                    {order.items.map((it, i) => (
                      <div key={`${it.slug}-${i}`}>
                        <div className="min-w-0">
                          <b>{it.brand} {it.name}</b>
                          <small>
                            {it.qty}× {formatPrice(it.price)}
                            {it.options?.withPlate ? " · met kenteken" : ""}
                            {it.options?.colorLabel ? ` · ${it.options.colorLabel}` : ""}
                          </small>
                        </div>
                        <span>{formatPrice(it.price * it.qty)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {state !== "paid" && (
                  <div className="mt-8">
                    {resumeError && <p className="ec-alert mb-3 text-center" role="alert">{resumeError}</p>}
                    <button onClick={handleResume} disabled={resuming} className="ec-action ec-submit ec-full">
                      <span>
                        {resuming ? (
                          <>
                            <Loader2 className="animate-spin" aria-hidden="true" /> Bezig…
                          </>
                        ) : (
                          <>
                            <RefreshCcw aria-hidden="true" />{" "}
                            {state === "failed" ? "Opnieuw betalen" : "Betaling hervatten"}
                          </>
                        )}
                      </span>
                    </button>
                    <p className="ec-summary-note">
                      Dezelfde bestelling wordt hergebruikt — er ontstaan geen dubbele orders.
                    </p>
                  </div>
                )}

                <div className="ec-actions-row">
                  <Link to="/" className="ec-action ec-outline"><span>Terug naar home</span></Link>
                  <button onClick={() => window.print()} className="ec-action ec-outline">
                    <span><Printer aria-hidden="true" /> Printen</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <p className="ec-status-foot">
            Bewaar deze pagina — je kunt hier altijd terugkeren om de status te bekijken of je
            betaling te hervatten.
          </p>
        </div>
      </div>
    </Layout>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="ec-info">
      <dt>{label}</dt>
      <dd className={mono ? "is-mono" : undefined}>{value}</dd>
    </div>
  );
}
