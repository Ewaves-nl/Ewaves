import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { klarnaInstalmentsAvailable } from "@/lib/klarna";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
import { useCart, lineUnitPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { placeOrder } from "@/lib/orders.functions";
import { createMolliePayment } from "@/lib/mollie.functions";
import { trackEvent } from "@/lib/track";
import { cleanPhone, countryToCode, normalizeEmail, normalizePostal } from "@/lib/contact-format";
import { ArrowLeft, ArrowUpRight, Check, CreditCard, Loader2, ShieldCheck, ShoppingCart, Zap } from "lucide-react";
import { CallbackButton } from "@/components/site/CallbackButton";
import { DiscountBox } from "@/components/site/DiscountBox";
import { useDiscount } from "@/lib/use-discount";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — EWaves" },
      { name: "description", content: "Rond je bestelling af bij EWaves." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

type Payment = "mollie" | "ideal" | "bancontact" | "overboeking" | "afspraak";

function Checkout() {
  const { detailed, total, count, clear } = useCart();
  const navigate = useNavigate();
  const submitOrder = useServerFn(placeOrder);
  const startMollie = useServerFn(createMolliePayment);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const idempotencyRef = useRef<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (count > 0) trackEvent("checkout_start", { value: total }); }, []);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    postal: "",
    city: "",
    country: "Nederland",
    payment: "mollie" as Payment,
    notes: "",
  });


  const discount = useDiscount(form.email.includes("@") && form.email.includes(".") ? normalizeEmail(form.email) : undefined);
  const finalTotal = Math.max(0, Math.round((total - (discount.applied?.amount ?? 0)) * 100) / 100);
  const [paidDiscount, setPaidDiscount] = useState<{ code: string; amount: number; total: number } | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  if (count === 0 && !orderNumber) {
    return (
      <Layout>
        <div className="ewaves-theme ec-overview ec-shop has-backdrop">
          <EcBackdrop />
          <EcPageHero breadcrumbs={CRUMBS} eyebrow="Checkout" title="Je winkelwagen is leeg." accent="leeg" />
          <div className="ec-container">
            <div className="ec-empty">
              <div className="ec-status-icon"><ShoppingCart /></div>
              <p>Voeg eerst een product toe om af te rekenen.</p>
              <div className="ec-empty-actions">
                <Link to="/e-crossers" className="ec-action"><span>Bekijk e-crossers <ArrowUpRight aria-hidden="true" /></span></Link>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (orderNumber) {
    return (
      <Layout>
        <div className="ewaves-theme ec-overview ec-shop">
          <EcPageHero breadcrumbs={[{ label: "Home", to: "/" }, { label: "Bedankt" }]} eyebrow="Bedankt" title="Bestelling geplaatst." accent="geplaatst" />
          <div className="ec-container">
            <div className="ec-status" data-testid="order-thanks">
              <div className="ec-status-icon is-success"><Check /></div>
              <p className="ec-status-text">
                Bedankt voor je bestelling. Je ordernummer is{" "}
                <strong>{orderNumber}</strong>. We nemen
                binnen één werkdag persoonlijk contact op om de levering en betaling af te stemmen.
              </p>
              {paidDiscount && (
                <p className="ec-status-text mt-4 !text-sm">
                  Kortingscode <strong className="font-mono">{paidDiscount.code}</strong>: <span className="is-accent">−{formatEur(paidDiscount.amount)}</span> · Totaal {formatEur(paidDiscount.total)}
                </p>
              )}
              <div className="ec-actions-row">
                <Link to="/" className="ec-action"><span>Terug naar home</span></Link>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const cc = countryToCode(form.country);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(form.email));
  const phoneValid = form.phone.replace(/\D/g, "").length >= 6;
  const errors = {
    name: form.name.trim().length < 2 ? "Vul je naam in" : null,
    email: !emailValid ? "Geldig e-mailadres vereist" : null,
    phone: !phoneValid ? "Geldig telefoonnummer vereist" : null,
    address: form.address.trim().length < 2 ? "Vul je adres in" : null,
    postal: form.postal.trim().length < 2 ? "Vul postcode in" : null,
    city: form.city.trim().length < 2 ? "Vul plaats in" : null,
  };
  const canSubmit = Object.values(errors).every((e) => e === null);

  async function submit() {
    // Hard guard: block any double-click / double-submit even if React state hasn't settled yet.
    if (submittingRef.current) return;
    if (!canSubmit) {
      setShowErrors(true);
      // Wait for the error messages to render before jumping to the first one.
      window.setTimeout(() => {
        const firstError = document.querySelector<HTMLElement>("[data-field-error='true']");
        firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
        firstError?.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
      }, 50);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    const combinedNotes = form.notes;

    const amountToPay = finalTotal;
    const discountCode = discount.applied?.code ?? null;

    // One idempotency key per checkout attempt — reused across retries so the
    // server never creates a second order for the same click.
    if (!idempotencyRef.current) {
      idempotencyRef.current =
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    }
    const idempotencyKey = idempotencyRef.current;

    // Mollie flow: create payment on server, redirect to hosted checkout.
    if (form.payment === "mollie") {
      try {
        const mollieRes = await startMollie({
          data: {
            origin: window.location.origin,
            customer: { name: form.name.trim(), email: normalizeEmail(form.email), phone: cleanPhone(form.phone, cc) },
            billing: {
              address: form.address.trim(),
              postal: normalizePostal(form.postal, cc),
              city: form.city.trim(),
              country: (form.country || "Nederland").trim(),
            },
            items: detailed.map((i) => ({ slug: i.slug, qty: i.qty, options: i.options ?? null })),
            notes: combinedNotes || null,
            amount_to_pay: amountToPay,
            idempotency_key: idempotencyKey,
            discount_code: discountCode,
          },
        });
        trackEvent("checkout_complete", { value: amountToPay, meta: { order_number: mollieRes.order_number, provider: "mollie" } });
        clear();
        discount.clearStored();
        window.location.href = mollieRes.checkout_url;
        return;
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("[checkout] mollie failed", err);
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("KORTING:")) {
          const m = msg.slice(msg.indexOf("KORTING:") + 8);
          discount.remove();
          discount.setError(m);
          setError(`${m}. Controleer je overzicht en probeer opnieuw.`);
          idempotencyRef.current = null;
        } else {
          setError("Betaling starten via Mollie is niet gelukt. Probeer opnieuw of kies een andere methode.");
        }
        setSubmitting(false);
        submittingRef.current = false;
        return;
      }
    }

    const paymentMap: Record<Exclude<Payment, "mollie">, "ideal" | "bancontact" | "banktransfer"> = {
      ideal: "ideal",
      bancontact: "bancontact",
      overboeking: "banktransfer",
      afspraak: "banktransfer",
    };
    const paymentKey = form.payment as Exclude<Payment, "mollie">;
    const payload = {
      customer: { name: form.name.trim(), email: normalizeEmail(form.email), phone: cleanPhone(form.phone, cc) },
      billing: {
        address: form.address.trim(),
        postal: normalizePostal(form.postal, cc),
        city: form.city.trim(),
        country: (form.country || "Nederland").trim(),
      },
      payment_method: paymentMap[paymentKey],
      items: detailed.map((i) => ({ slug: i.slug, qty: i.qty, options: i.options ?? null })),
      notes: combinedNotes || null,
      discount_code: discountCode,
    };

    try {
      const result = await submitOrder({ data: payload });
      if (discount.applied) setPaidDiscount({ code: discount.applied.code, amount: discount.applied.amount, total: finalTotal });
      discount.clearStored();
      setOrderNumber(result.order_number);
      trackEvent("checkout_complete", { value: total, meta: { order_number: result.order_number } });
      clear();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("KORTING:")) {
        const m = msg.slice(msg.indexOf("KORTING:") + 8);
        discount.remove();
        discount.setError(m);
        setError(`${m}. Controleer je overzicht en probeer opnieuw.`);
        return;
      }
      const fallbackRef = `EW-${Date.now().toString(36).toUpperCase()}`;
      try {
        const prev = JSON.parse(localStorage.getItem("ewaves_pending_orders") || "[]");
        prev.push({ ref: fallbackRef, at: new Date().toISOString(), total, payload });
        localStorage.setItem("ewaves_pending_orders", JSON.stringify(prev));
      } catch {
        // ignore
      }
      // eslint-disable-next-line no-console
      console.error("[checkout] submit fallback", err);
      trackEvent("checkout_fallback", { value: total, meta: { ref: fallbackRef } });
      setOrderNumber(fallbackRef);
      clear();
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop">
        <EcPageHero breadcrumbs={CRUMBS} eyebrow="Checkout" title="Bestelling afronden." accent="afronden" />
        <div className="ec-container">
          <div className="ec-shop-grid">
            <div className="ec-shop-main">
              <button type="button" onClick={() => navigate({ to: "/winkelwagen" })} className="ec-detail-back !mt-0 !px-0 justify-self-start">
                <ArrowLeft aria-hidden="true" /> Terug naar winkelwagen
              </button>

              {/* Klant + adres */}
              <div className="ec-panel is-outline">
                <h2 className="ec-bar-heading">Jouw gegevens</h2>
                <div className="ec-form-grid">
                  <Field label="Naam" required error={showErrors ? errors.name : null}>
                    <Input value={form.name} onChange={(v) => set("name", v)} maxLength={100} autoComplete="name" invalid={showErrors && !!errors.name} />
                  </Field>
                  <div className="ec-form-grid cols-2">
                    <Field label="E-mail" required error={showErrors ? errors.email : null}>
                      <Input type="email" value={form.email} onChange={(v) => set("email", v)} onBlur={() => set("email", normalizeEmail(form.email))} maxLength={255} autoComplete="email" invalid={showErrors && !!errors.email} />
                    </Field>
                    <Field label="Telefoon" required error={showErrors ? errors.phone : null}>
                      <Input type="tel" value={form.phone} onChange={(v) => set("phone", v)} onBlur={() => set("phone", cleanPhone(form.phone, cc))} maxLength={30} placeholder="06 12345678" autoComplete="tel" invalid={showErrors && !!errors.phone} />
                    </Field>
                  </div>
                  <Field label="Adres + huisnummer" required error={showErrors ? errors.address : null}>
                    <Input value={form.address} onChange={(v) => set("address", v)} maxLength={200} autoComplete="street-address" invalid={showErrors && !!errors.address} />
                  </Field>
                  <div className="ec-form-grid cols-3">
                    <Field label="Postcode" required error={showErrors ? errors.postal : null}>
                      <Input value={form.postal} onChange={(v) => set("postal", v)} onBlur={() => set("postal", normalizePostal(form.postal, cc))} maxLength={10} autoComplete="postal-code" invalid={showErrors && !!errors.postal} />
                    </Field>
                    <Field label="Plaats" required error={showErrors ? errors.city : null}>
                      <Input value={form.city} onChange={(v) => set("city", v)} maxLength={100} autoComplete="address-level2" invalid={showErrors && !!errors.city} />
                    </Field>
                    <Field label="Land">
                      <Input value={form.country} onChange={(v) => set("country", v)} maxLength={60} autoComplete="country-name" />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Betaling */}
              <div className="ec-panel is-outline">
                <h2 className="ec-bar-heading">Betaling</h2>
                <h3 className="ec-subhead">Betaalmethode</h3>
                <div className="ec-pay-grid" role="group" aria-label="Betaalmethode">
                  {[
                    { id: "mollie", label: "Online betalen — inclusief Klarna", sub: klarnaInstalmentsAvailable(finalTotal) ? "iDEAL, creditcard, PayPal, Bancontact & Klarna (achteraf of in 3 termijnen) via Mollie" : "iDEAL, creditcard, PayPal, Bancontact & Klarna via Mollie", featured: true },
                    { id: "ideal", label: "iDEAL (handmatig)", sub: "Wij sturen betaalverzoek" },
                    { id: "bancontact", label: "Bancontact (handmatig)", sub: "Voor BE-klanten" },
                    { id: "overboeking", label: "Bankoverboeking", sub: "Vooraf overmaken" },
                    { id: "afspraak", label: "Betaling bij afspraak", sub: "PIN of contant" },
                  ].map((p) => {
                    const active = form.payment === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => set("payment", p.id as Payment)}
                        aria-pressed={active}
                        className={`ec-pay-option${active ? " is-active" : ""}${p.featured ? " is-featured" : ""}`}
                      >
                        <span className="ec-pay-radio" aria-hidden="true">{active && <Check />}</span>
                        <span className="ec-pay-icon" aria-hidden="true">{p.id === "mollie" ? <Zap /> : <CreditCard />}</span>
                        <span className="min-w-0">
                          <span className="ec-pay-title">
                            {p.label}
                            {p.featured && <span className="ec-badge">Aanbevolen</span>}
                          </span>
                          <span className="ec-pay-sub">{p.sub}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <Field label="Opmerkingen (optioneel)">
                    <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3} maxLength={500} className="ec-field" />
                  </Field>
                </div>
              </div>
            </div>

            <aside className="ec-shop-aside ec-summary ec-sticky lg:self-start" data-testid="checkout-summary" aria-labelledby="checkout-summary-title">
              <h2 id="checkout-summary-title" className="ec-bar-heading"><span className="lg:hidden">Jouw bestelling</span><span className="hidden lg:inline">Overzicht</span></h2>
              <ul className="ec-summary-items">
                {detailed.map((i) => (
                  <li key={i.slug}>
                    <span>{i.qty}× {i.product.name}{i.options?.withPlate ? " (met kenteken)" : ""}</span>
                    <span>{formatPrice(lineUnitPrice(i.product.price, i.options) * i.qty)}</span>
                  </li>
                ))}
              </ul>
              <DiscountBox className="ec-summary-block" applied={discount.applied} error={discount.error} loading={discount.loading} onApply={discount.apply} onRemove={discount.remove} />
              <dl className="ec-summary-rows ec-summary-block">
                <div><dt>Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
                {discount.applied && (
                  <div data-testid="discount-row"><dt>Korting ({discount.applied.code})</dt><dd className="is-accent">−{formatEur(discount.applied.amount)}</dd></div>
                )}
                <div><dt>Verzendkosten</dt><dd className="is-accent">Op afspraak</dd></div>
              </dl>
              <div className="ec-summary-total ec-summary-block">
                <span>Totaal incl. BTW</span>
                <strong data-testid="checkout-total">{formatPrice(finalTotal)}</strong>
              </div>
              <p className="ec-summary-note is-left mt-5">
                <ShieldCheck aria-hidden="true" /> Veilig afrekenen — gegevens versleuteld.
              </p>
              <div className="hidden lg:block ec-summary-block">
                <p className="ec-summary-note !text-left !mt-0 mb-3">
                  Liever eerst even bellen? Geen aanbetaling, geen verplichting.
                </p>
                <CallbackButton source="checkout" variant="outline" className="ec-full" />
              </div>
            </aside>

            {/* Staat in de code ná het overzicht, zodat op mobiel producten, kortingscode en totaal vóór de bestelknop komen. */}
            <div className="ec-shop-after">
              {error && <div className="ec-alert" role="alert">{error}</div>}

              <div className="ec-trust-row">
                <span><ShieldCheck aria-hidden="true" /> Veilig betalen via iDEAL</span>
                <span className="is-tag">Klarna — achteraf of in 3× betalen</span>
                <span><Check aria-hidden="true" /> 14 dagen bedenktijd</span>
                <span><Check aria-hidden="true" /> Fabrieksgarantie</span>
              </div>

              <button type="button" disabled={submitting} onClick={submit} className="ec-action ec-submit ec-full" data-testid="place-order">
                <span>
                  {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
                  Bestelling plaatsen — {formatPrice(finalTotal)}
                </span>
              </button>
              <p className="ec-summary-note !mt-0">
                We nemen binnen 1 werkdag persoonlijk contact op om levering af te stemmen.
              </p>
              <div className="lg:hidden ec-panel">
                <p className="ec-summary-note !text-left !mt-0 mb-3">
                  Liever eerst even bellen? Geen aanbetaling, geen verplichting.
                </p>
                <CallbackButton source="checkout" variant="outline" className="ec-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

const CRUMBS = [{ label: "Home", to: "/" }, { label: "Winkelwagen", to: "/winkelwagen" }, { label: "Checkout" }];

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0" data-field-error={error ? "true" : "false"}>
      <span className="ec-label">
        {label} {required && <b>*</b>}
      </span>
      {children}
      {error && <span className="ec-field-error">{error}</span>}
    </label>
  );
}

function Input(props: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  maxLength?: number;
  onBlur?: () => void;
  placeholder?: string;
  autoComplete?: string;
  invalid?: boolean;
}) {
  return (
    <input
      onBlur={props.onBlur}
      placeholder={props.placeholder}
      type={props.type ?? "text"}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      maxLength={props.maxLength}
      autoComplete={props.autoComplete}
      aria-invalid={props.invalid ? true : undefined}
      className="ec-field"
    />
  );
}

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}
