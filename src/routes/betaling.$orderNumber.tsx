import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
import { getOrderPaymentStatus, resumeOrderPayment } from "@/lib/mollie.functions";
import { Check, Clock, XCircle, Loader2, RefreshCcw, Printer, MessageCircle, Phone, Mail } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { methodLabel, isPayLaterMethod } from "@/lib/payment-methods";
import { NAP } from "@/lib/business-facts";
import { useCart } from "@/lib/cart";
import { trackEvent } from "@/lib/track";
import { trackConversion } from "@/lib/rampify";

export const Route = createFileRoute("/betaling/$orderNumber")({
  head: () => ({
    meta: [
      { title: "Betalingsstatus — EWaves" },
      { name: "description", content: "Bekijk de betaalstatus van je EWaves-bestelling en hervat veilig je betaling." },
      { property: "og:title", content: "Betalingsstatus — EWaves" },
      { property: "og:description", content: "Bekijk de betaalstatus van je EWaves-bestelling en hervat veilig je betaling." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { t?: string } => (typeof s["t"] === "string" && s["t"] ? { t: s["t"] } : {}),
  component: PaymentStatus,
});

type Order = NonNullable<Awaited<ReturnType<typeof getOrderPaymentStatus>>["order"]>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Polling: 10 quick checks (every 3 s), then every 15 s until 5 minutes have passed.
const FAST_TRIES = 10;
const FAST_MS = 3000;
const SLOW_MS = 15000;
const MAX_MS = 5 * 60 * 1000;
const PENDING_KEY = "ewaves_pending_order";
const ATTEMPT_KEY = "ewaves_checkout_attempt";
const DISCOUNT_KEY = "ewaves_discount_code";

function PaymentStatus() {
  const { orderNumber } = Route.useParams();
  const { t } = Route.useSearch();
  const token = t && UUID.test(t) ? t : "";
  const fetchStatus = useServerFn(getOrderPaymentStatus);
  const resumePayment = useServerFn(resumeOrderPayment);
  const { clear } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(!!token);
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pollingDone, setPollingDone] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const started = useRef(0);
  const tries = useRef(0);

  const load = useCallback(
    async (live: boolean) => {
      const r = await fetchStatus({ data: { order_number: orderNumber, token, live } });
      setLoadError(!r.ok);
      if (r.ok) setOrder(r.order);
      return r.ok ? r.order : null;
    },
    [fetchStatus, orderNumber, token],
  );

  useEffect(() => {
    if (!token) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (!started.current) started.current = Date.now();
    (async () => {
      const n = tries.current++;
      let current: Order | null = null;
      try {
        // Ask Mollie directly on the first check, every third quick check and every slow check,
        // so the page does not depend on a delayed notification.
        current = await load(n === 0 || n >= FAST_TRIES || n % 3 === 0);
      } catch {
        if (alive) setLoadError(true);
      }
      if (!alive) return;
      setLoading(false);
      const waiting = current?.state === "pending";
      if (!waiting) return;
      if (Date.now() - started.current >= MAX_MS) { setPollingDone(true); return; }
      timer = setTimeout(() => setTick((x) => x + 1), n + 1 < FAST_TRIES ? FAST_MS : SLOW_MS);
    })();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [token, tick, load]);

  const state = order?.state ?? null;

  // Only once the money is in (or approved) the cart is emptied and the purchase is counted, once per order.
  useEffect(() => {
    if (!order || (order.state !== "paid" && order.state !== "authorized")) return;
    try {
      const pending = JSON.parse(localStorage.getItem(PENDING_KEY) || "null") as { order_number?: string } | null;
      if (pending?.order_number === order.order_number) {
        localStorage.removeItem(PENDING_KEY);
        localStorage.removeItem(DISCOUNT_KEY);
        sessionStorage.removeItem(ATTEMPT_KEY);
        clear();
      }
      const flag = `ewaves_purchase_${order.order_number}`;
      if (!localStorage.getItem(flag)) {
        localStorage.setItem(flag, "1");
        const meta = { order_number: order.order_number, method: order.payment_method, state: order.state };
        trackEvent("purchase", { value: order.total, meta });
        trackEvent("checkout_complete", { value: order.total, meta });
        trackConversion("purchase_order");
      }
    } catch { /* storage unavailable: nothing to clean up */ }
  }, [order, clear]);

  async function handleRefresh() {
    setRefreshing(true);
    try { await load(true); } catch { setLoadError(true); }
    setRefreshing(false);
  }

  async function handleResume() {
    setResuming(true);
    setResumeError(null);
    try {
      const r = await resumePayment({ data: { order_number: orderNumber, token, origin: window.location.origin } });
      if (r.ok) { window.location.href = r.checkout_url; return; }
      if (r.kind === "paid") await load(true).catch(() => undefined);
      else setResumeError(r.message);
    } catch {
      setResumeError("De betaling opnieuw starten is niet gelukt. Controleer je internetverbinding en probeer het opnieuw.");
    }
    setResuming(false);
  }

  const contact = (
    <div className="ec-actions-row">
      <a href={`https://wa.me/${NAP.phoneTel.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="ec-action"><span><MessageCircle aria-hidden="true" /> WhatsApp</span></a>
      <a href={`tel:${NAP.phoneTel}`} className="ec-action ec-outline"><span><Phone aria-hidden="true" /> {NAP.phone}</span></a>
      <a href={`mailto:${NAP.email}`} className="ec-action ec-outline"><span><Mail aria-hidden="true" /> E-mail</span></a>
    </div>
  );

  // No (valid) token, or the link does not match an order: explain and offer contact.
  if (!token || (!loading && !order)) {
    const broken = !token || !loadError;
    return (
      <Layout>
        <div className="ewaves-theme ec-overview ec-shop has-backdrop">
          <EcBackdrop />
          <EcPageHero
            breadcrumbs={[{ label: "Home", to: "/" }, { label: "Betaling" }]}
            eyebrow="Betaling"
            title={broken ? "Deze link werkt niet." : "Status ophalen lukt niet."}
            accent={broken ? "werkt niet" : "lukt niet"}
          />
          <div className="ec-container">
            <div className="ec-status" data-testid="payment-invalid">
              <div className="ec-status-icon"><Clock /></div>
              {broken ? (
                <p className="ec-status-text">
                  Deze pagina is alleen te openen met de persoonlijke link van je bestelling. De link is onvolledig of hoort niet bij een bestelling.
                  Gebruik de link uit je bevestiging of van de betaalpagina. Kom je er niet uit? Stuur ons je ordernummer
                  {orderNumber ? <> <strong className="font-mono">{orderNumber}</strong></> : null}, dan zoeken we het direct voor je op.
                </p>
              ) : (
                <p className="ec-status-text">
                  We kunnen de status van je bestelling nu niet ophalen. Er is niets misgegaan met je betaling. Probeer het zo opnieuw of neem contact met ons op.
                </p>
              )}
              {!broken && (
                <div className="mt-6">
                  <button onClick={handleRefresh} disabled={refreshing} className="ec-action ec-submit ec-full">
                    <span>{refreshing ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCcw aria-hidden="true" />} Opnieuw proberen</span>
                  </button>
                </div>
              )}
              {contact}
              <div className="ec-actions-row">
                <Link to="/" className="ec-action ec-outline"><span>Terug naar home</span></Link>
                <Link to="/e-crossers" className="ec-action ec-outline"><span>Bekijk e-crossers</span></Link>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const HEAD: Record<NonNullable<typeof state> | "loading", { title: string; accent: string }> = {
    loading: { title: "Status ophalen…", accent: "ophalen" },
    paid: { title: "Betaling ontvangen.", accent: "ontvangen" },
    authorized: { title: "Betaling goedgekeurd.", accent: "goedgekeurd" },
    failed: { title: "Betaling niet gelukt.", accent: "niet gelukt" },
    pending: { title: "Betaling wordt verwerkt…", accent: "verwerkt" },
    manual: { title: "Bestelling geplaatst.", accent: "geplaatst" },
    processing: { title: "Bestelling in behandeling.", accent: "behandeling" },
  };
  const head = HEAD[state ?? "loading"];
  const firstName = order?.customer_name.trim().split(/\s+/)[0] ?? "";
  const success = state === "paid" || state === "authorized" || state === "manual" || state === "processing";
  const canPayOnline = state === "failed" || state === "pending" || state === "manual";

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop has-backdrop">
        <EcBackdrop />
        <EcPageHero breadcrumbs={[{ label: "Home", to: "/" }, { label: "Betaling" }]} eyebrow="Betaling" title={head.title} accent={head.accent} />
        <div className="ec-container">
          <div className="ec-status" data-testid="payment-status" data-state={state ?? "loading"}>
            <div className={`ec-status-icon${success ? " is-success" : state === "failed" ? " is-danger" : ""}`}>
              {!order ? <Loader2 className="animate-spin" /> : success ? <Check /> : state === "failed" ? <XCircle /> : <Clock />}
            </div>

            {!order ? (
              <p className="ec-status-text">Status ophalen…</p>
            ) : state === "paid" ? (
              <p className="ec-status-text">
                Bedankt {firstName}! We hebben je betaling van <strong>{formatPrice(order.total)}</strong> ontvangen.
                We nemen binnen één werkdag persoonlijk contact met je op over de levering.
                {order.mail_sent ? <> Je bevestiging is verstuurd naar <strong>{order.customer_email}</strong>.</> : null}
              </p>
            ) : state === "authorized" ? (
              <p className="ec-status-text">
                Bedankt {firstName}! Je betaling is goedgekeurd door {isPayLaterMethod(order.payment_method) ? methodLabel(order.payment_method) : "je betaalmethode"}.
                We nemen contact op over levering.
                {order.mail_sent ? <> Je bevestiging is verstuurd naar <strong>{order.customer_email}</strong>.</> : null}
              </p>
            ) : state === "failed" ? (
              <p className="ec-status-text">
                De betaling voor bestelling <strong>{order.order_number}</strong> is niet voltooid. Er is niets afgeschreven.
                Je kunt het opnieuw proberen: dezelfde bestelling wordt gebruikt.
              </p>
            ) : state === "manual" ? (
              <p className="ec-status-text">
                Bedankt {firstName}! Je bestelling <strong>{order.order_number}</strong> is bij ons binnen.{" "}
                {order.payment_method === "afspraak"
                  ? "Je betaalt bij de afspraak met PIN of contant. We nemen binnen één werkdag contact met je op om een afspraak te plannen."
                  : "Zodra je overboeking binnen is, nemen we contact met je op over de levering."}
                {order.mail_sent ? <> Je bevestiging is verstuurd naar <strong>{order.customer_email}</strong>.</> : null}
              </p>
            ) : state === "processing" ? (
              <p className="ec-status-text">Je bestelling <strong>{order.order_number}</strong> is bij ons in behandeling. We houden je op de hoogte.</p>
            ) : (
              <p className="ec-status-text">
                {pollingDone
                  ? "We hebben nog geen bevestiging van je betaling ontvangen. Heb je al betaald? Dan komt het goed: de bevestiging kan soms wat later binnenkomen. Vernieuw de status of neem contact met ons op."
                  : "We wachten nog op bevestiging van je betaling. Deze pagina ververst automatisch."}
              </p>
            )}

            {order && state === "manual" && order.payment_method === "banktransfer" && (
              <div className="ec-bankbox" data-testid="bank-instructions">
                {order.bank ? (
                  <>
                    Maak <b>{formatPrice(order.total)}</b> over naar <b className="is-mono">{order.bank.iban}</b>
                    {order.bank.name ? <> ten name van <b>{order.bank.name}</b></> : null}, met als omschrijving <b className="is-mono">{order.order_number}</b>.
                  </>
                ) : (
                  <>We sturen je de bankgegevens persoonlijk toe. Vermeld bij je overboeking het ordernummer <b className="is-mono">{order.order_number}</b>.</>
                )}
              </div>
            )}

            {order && (
              <>
                <dl className="ec-info-grid">
                  <InfoRow label="Ordernummer" value={order.order_number} mono />
                  <InfoRow label="Besteldatum" value={new Date(order.created_at).toLocaleString("nl-NL", { dateStyle: "medium", timeStyle: "short" })} />
                  <InfoRow label="Betaalmethode" value={methodLabel(order.payment_method)} />
                  {order.discount_code && order.discount_amount > 0 && (
                    <InfoRow label={`Korting (${order.discount_code})`} value={`−${formatPrice(order.discount_amount)}`} />
                  )}
                  <InfoRow label="Totaal" value={formatPrice(order.total)} />
                </dl>

                {order.items.length > 0 && (
                  <div className="ec-lines">
                    {order.items.map((it, i) => {
                      const qty = Number(it.qty ?? it.quantity ?? 1);
                      return (
                        <div key={`${it.slug ?? it.name}-${i}`}>
                          <div className="min-w-0">
                            <b>{it.brand ? `${it.brand} ` : ""}{it.name}</b>
                            <small>
                              {qty}× {formatPrice(it.price)}
                              {it.options?.withPlate ? " · met kenteken" : ""}
                              {it.options?.colorLabel ? ` · ${it.options.colorLabel}` : ""}
                            </small>
                          </div>
                          <span>{formatPrice(it.price * qty)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {state === "pending" && (
                  <div className="mt-8">
                    <button onClick={handleRefresh} disabled={refreshing} className="ec-action ec-outline ec-full" data-testid="refresh-status">
                      <span>{refreshing ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCcw aria-hidden="true" />} Status vernieuwen</span>
                    </button>
                  </div>
                )}

                {canPayOnline && (
                  <div className={state === "pending" ? "mt-3" : "mt-8"}>
                    {resumeError && <p className="ec-alert mb-3 text-center" role="alert">{resumeError}</p>}
                    <button onClick={handleResume} disabled={resuming} className={`ec-action ec-full ${state === "manual" ? "ec-outline" : "ec-submit"}`} data-testid="resume-payment">
                      <span>
                        {resuming ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCcw aria-hidden="true" />}{" "}
                        {resuming ? "Bezig…" : state === "failed" ? "Opnieuw betalen" : state === "manual" ? "Liever nu online betalen" : "Betaling hervatten"}
                      </span>
                    </button>
                    <p className="ec-summary-note">Dezelfde bestelling wordt hergebruikt: er ontstaat geen dubbele bestelling.</p>
                  </div>
                )}

                {(state === "failed" || (state === "pending" && pollingDone)) && contact}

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
            Bewaar deze pagina: je kunt hier altijd terugkeren om de status van je bestelling te bekijken
            {canPayOnline ? " of je betaling af te ronden" : ""}.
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
