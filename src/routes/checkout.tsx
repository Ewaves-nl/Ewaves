import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useCart, lineUnitPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { placeOrder } from "@/lib/orders.functions";
import { createMolliePayment } from "@/lib/mollie.functions";
import { trackEvent } from "@/lib/track";
import { cleanPhone, countryToCode, normalizeEmail, normalizePostal } from "@/lib/contact-format";
import { Check, CreditCard, Loader2, ShieldCheck, Zap } from "lucide-react";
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
        <PageHeader eyebrow="Checkout" title="Je winkelwagen is leeg." />
        <section className="py-20 bg-background">
          <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
            <Link
              to="/e-crossers"
              className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Bekijk e-crossers
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  if (orderNumber) {
    return (
      <Layout>
        <PageHeader eyebrow="Bedankt" title="Bestelling geplaatst." />
        <section className="py-20 bg-background">
          <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center rounded-3xl border border-border bg-surface p-12">
            <div className="mx-auto size-14 rounded-full bg-brand/15 text-brand flex items-center justify-center mb-6">
              <Check className="size-6" />
            </div>
            <p className="text-foreground/70">
              Bedankt voor je bestelling. Je ordernummer is{" "}
              <span className="font-semibold text-foreground">{orderNumber}</span>. We nemen
              binnen één werkdag persoonlijk contact op om de levering en betaling af te stemmen.
            </p>
            {paidDiscount && (
              <p className="mt-4 text-sm text-foreground/70">
                Kortingscode <strong className="font-mono">{paidDiscount.code}</strong>: <span className="text-brand font-semibold">−{formatEur(paidDiscount.amount)}</span> · Totaal {formatEur(paidDiscount.total)}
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
      const firstError = document.querySelector("[data-field-error='true']");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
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
      <PageHeader eyebrow="Checkout" title="Bestelling afronden." />
      <section className="py-12 lg:py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-x-10 lg:gap-y-6">
          <div className="lg:col-span-2 lg:col-start-1 lg:row-start-1 space-y-6 min-w-0">
            <button
              type="button"
              onClick={() => navigate({ to: "/winkelwagen" })}
              className="text-sm text-foreground/60 hover:text-brand uppercase tracking-wider"
            >
              ← Terug naar winkelwagen
            </button>

            {/* Klant + adres */}
            <div className="rounded-3xl border border-border bg-surface p-7 lg:p-9 space-y-5">
              <h2 className="font-display text-2xl font-semibold">Jouw gegevens</h2>
              <Field label="Naam" required error={showErrors ? errors.name : null}>
                <Input value={form.name} onChange={(v) => set("name", v)} maxLength={100} />
              </Field>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="E-mail" required error={showErrors ? errors.email : null}>
                  <Input type="email" value={form.email} onChange={(v) => set("email", v)} onBlur={() => set("email", normalizeEmail(form.email))} maxLength={255} />
                </Field>
                <Field label="Telefoon" required error={showErrors ? errors.phone : null}>
                  <Input type="tel" value={form.phone} onChange={(v) => set("phone", v)} onBlur={() => set("phone", cleanPhone(form.phone, cc))} maxLength={30} placeholder="06 12345678" />
                </Field>
              </div>
              <Field label="Adres + huisnummer" required error={showErrors ? errors.address : null}>
                <Input value={form.address} onChange={(v) => set("address", v)} maxLength={200} />
              </Field>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Postcode" required error={showErrors ? errors.postal : null}>
                  <Input value={form.postal} onChange={(v) => set("postal", v)} onBlur={() => set("postal", normalizePostal(form.postal, cc))} maxLength={10} />
                </Field>
                <Field label="Plaats" required error={showErrors ? errors.city : null}>
                  <Input value={form.city} onChange={(v) => set("city", v)} maxLength={100} />
                </Field>
                <Field label="Land">
                  <Input value={form.country} onChange={(v) => set("country", v)} maxLength={60} />
                </Field>
              </div>
            </div>

            {/* Betaling */}
            <div className="rounded-3xl border border-border bg-surface p-7 lg:p-9 space-y-5">
              <h2 className="font-display text-2xl font-semibold">Betaling</h2>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold">Betaalmethode</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: "mollie", label: "Online betalen — inclusief Klarna", sub: "iDEAL, creditcard, PayPal, Bancontact & Klarna (achteraf of in 3 termijnen) via Mollie", featured: true },
                    { id: "ideal", label: "iDEAL (handmatig)", sub: "Wij sturen betaalverzoek" },
                    { id: "bancontact", label: "Bancontact (handmatig)", sub: "Voor BE-klanten" },
                    { id: "overboeking", label: "Bankoverboeking", sub: "Vooraf overmaken" },
                    { id: "afspraak", label: "Betaling bij afspraak", sub: "PIN of contant" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => set("payment", p.id as Payment)}
                      className={`text-left rounded-2xl border p-4 transition ${
                        form.payment === p.id
                          ? "border-brand bg-brand/5 glow-brand"
                          : "border-border bg-background hover:border-brand/60"
                      } ${p.featured ? "sm:col-span-2" : ""}`}
                    >
                      <div className="flex items-center gap-3">
                        {p.id === "mollie" ? <Zap className="size-5 text-brand" /> : <CreditCard className="size-5 text-brand" />}
                        <div>
                          <div className="font-semibold flex items-center gap-2">
                            {p.label}
                            {p.featured && <span className="text-[10px] uppercase tracking-wider bg-brand/15 text-brand px-2 py-0.5 rounded-full">Aanbevolen</span>}
                          </div>
                          <div className="text-xs text-foreground/60">{p.sub}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>


              <Field label="Opmerkingen (optioneel)">
                <textarea
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  rows={3}
                  maxLength={500}
                  className="w-full bg-background border border-border rounded-xl p-4 focus:border-brand outline-none resize-none"
                />
              </Field>
            </div>
          </div>

          <aside className="min-w-0 rounded-3xl border border-border bg-surface p-6 lg:p-7 h-fit lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:self-start lg:sticky lg:top-24" data-testid="checkout-summary">
            <h2 className="font-display text-xl font-semibold"><span className="lg:hidden">Jouw bestelling</span><span className="hidden lg:inline">Overzicht</span></h2>
            <ul className="mt-5 space-y-3 text-sm">
              {detailed.map((i) => (
                <li key={i.slug} className="flex justify-between gap-3">
                  <span className="text-foreground/70 truncate">
                    {i.qty}× {i.product.name}{i.options?.withPlate ? " (met kenteken)" : ""}
                  </span>
                  <span className="font-semibold shrink-0">{formatPrice(lineUnitPrice(i.product.price, i.options) * i.qty)}</span>
                </li>
              ))}
            </ul>
            <DiscountBox className="mt-5 pt-5 border-t border-border" applied={discount.applied} error={discount.error} loading={discount.loading} onApply={discount.apply} onRemove={discount.remove} />
            <dl className="mt-5 space-y-2 text-sm border-t border-border pt-5">
              <div className="flex justify-between"><dt className="text-foreground/60">Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
              {discount.applied && (
                <div className="flex justify-between" data-testid="discount-row"><dt className="text-foreground/60">Korting ({discount.applied.code})</dt><dd className="text-brand font-semibold">−{formatEur(discount.applied.amount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-foreground/60">Verzendkosten</dt><dd className="text-brand">Op afspraak</dd></div>

            </dl>
            <div className="mt-5 pt-5 border-t border-border flex justify-between items-end">
              <span className="text-xs uppercase tracking-wider text-foreground/60">Totaal incl. BTW</span>
              <span className="font-display text-2xl font-semibold" data-testid="checkout-total">{formatPrice(finalTotal)}</span>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-foreground/50">
              <ShieldCheck className="size-3.5" /> Veilig afrekenen — gegevens versleuteld.
            </div>
            <div className="hidden lg:block mt-6 pt-6 border-t border-border">
              <p className="text-xs text-foreground/60 mb-3">
                Liever eerst even bellen? Geen aanbetaling, geen verplichting.
              </p>
              <CallbackButton source="checkout" variant="outline" className="w-full" />
            </div>
          </aside>

          {/* Staat in de code ná het overzicht, zodat op mobiel producten, kortingscode en totaal vóór de bestelknop komen. */}
          <div className="lg:col-span-2 lg:col-start-1 lg:row-start-2 space-y-6 min-w-0">
            {error && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/5 p-4 text-sm text-red-500">
                {error}
              </div>
            )}

            <div className="rounded-2xl border border-border bg-surface/60 p-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-foreground/70">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-brand" /> Veilig betalen via iDEAL</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFA8CD] bg-[#FFA8CD]/10 px-2 py-0.5 rounded-full">Klarna — achteraf of in 3× betalen</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-brand" /> 14 dagen bedenktijd</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-brand" /> Fabrieksgarantie</span>
            </div>


            <button
              type="button"
              disabled={submitting}
              onClick={submit}
              className="w-full inline-flex items-center justify-center gap-2 h-14 rounded-full bg-brand text-brand-foreground font-semibold text-lg hover:opacity-90 transition glow-brand disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />}
              Bestelling plaatsen — {formatPrice(finalTotal)}

            </button>
            <p className="text-xs text-foreground/50 text-center -mt-2">
              We nemen binnen 1 werkdag persoonlijk contact op om levering af te stemmen.
            </p>
            <div className="lg:hidden rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs text-foreground/60 mb-3">
                Liever eerst even bellen? Geen aanbetaling, geen verplichting.
              </p>
              <CallbackButton source="checkout" variant="outline" className="w-full" />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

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
    <label className="block" data-field-error={error ? "true" : "false"}>
      <span className="block text-xs uppercase tracking-wider text-foreground/60 mb-2">
        {label} {required && <span className="text-brand">*</span>}
      </span>
      {children}
      {error && <span className="block mt-1.5 text-xs text-red-500">{error}</span>}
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
}) {
  return (
    <input
      onBlur={props.onBlur}
      placeholder={props.placeholder}
      type={props.type ?? "text"}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      maxLength={props.maxLength}
      className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
    />
  );
}

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(n);
}
