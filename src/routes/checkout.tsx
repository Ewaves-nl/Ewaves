import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useCart, lineUnitPrice } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { placeOrder } from "@/lib/orders.functions";
import { createMolliePayment } from "@/lib/mollie.functions";
import { trackEvent } from "@/lib/track";
import { Check, CreditCard, Loader2, ShieldCheck, Zap } from "lucide-react";
import { CallbackButton } from "@/components/site/CallbackButton";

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
type Plan = "deposit" | "on-delivery";

function Checkout() {
  const { detailed, total, count, clear } = useCart();
  const navigate = useNavigate();
  const submitOrder = useServerFn(placeOrder);
  const startMollie = useServerFn(createMolliePayment);
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (count > 0) trackEvent("checkout_start", { value: total }); }, []);

  const hasEcrosser = detailed.some(
    (i) =>
      ["instap", "gevorderd", "high-end"].includes(i.product.category) &&
      i.product.price >= 1000,
  );
  const deposit = Math.round(total * 0.5);
  const remainder = total - deposit;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    postal: "",
    city: "",
    country: "Nederland",
    plan: "deposit" as Plan,
    payment: "mollie" as Payment,
    notes: "",
  });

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

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim());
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
    if (!canSubmit) {
      setShowErrors(true);
      const firstError = document.querySelector("[data-field-error='true']");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    setError(null);
    const planNote = hasEcrosser
      ? form.plan === "deposit"
        ? `[Betaalplan: 50% aanbetaling nu (${formatPrice(deposit)}) — restant bij levering (${formatPrice(remainder)})]`
        : `[Betaalplan: Volledige betaling bij levering (${formatPrice(total)})]`
      : "";
    const combinedNotes = [planNote, form.notes].filter(Boolean).join("\n\n");

    const amountToPay = hasEcrosser && form.plan === "deposit" ? deposit : hasEcrosser && form.plan === "on-delivery" ? 0 : total;

    // Mollie flow: create payment on server, redirect to hosted checkout.
    if (form.payment === "mollie" && !(hasEcrosser && form.plan === "on-delivery")) {
      try {
        const mollieRes = await startMollie({
          data: {
            origin: window.location.origin,
            customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
            billing: {
              address: form.address.trim(),
              postal: form.postal.trim(),
              city: form.city.trim(),
              country: (form.country || "Nederland").trim(),
            },
            items: detailed.map((i) => ({ slug: i.slug, qty: i.qty, options: i.options ?? null })),
            notes: combinedNotes || null,
            amount_to_pay: amountToPay,
          },
        });
        trackEvent("checkout_complete", { value: amountToPay, meta: { order_number: mollieRes.order_number, provider: "mollie" } });
        clear();
        window.location.href = mollieRes.checkout_url;
        return;
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("[checkout] mollie failed", err);
        setError("Betaling starten via Mollie is niet gelukt. Probeer opnieuw of kies een andere methode.");
        setSubmitting(false);
        return;
      }
    }

    const paymentMap: Record<Exclude<Payment, "mollie">, "ideal" | "bancontact" | "banktransfer"> = {
      ideal: "ideal",
      bancontact: "bancontact",
      overboeking: "banktransfer",
      afspraak: "banktransfer",
    };
    const paymentKey: Exclude<Payment, "mollie"> = form.payment === "mollie" ? "overboeking" : form.payment;
    const payload = {
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
      billing: {
        address: form.address.trim(),
        postal: form.postal.trim(),
        city: form.city.trim(),
        country: (form.country || "Nederland").trim(),
      },
      payment_method: (form.plan === "on-delivery" && hasEcrosser ? "banktransfer" : paymentMap[paymentKey]) as
        | "ideal"
        | "bancontact"
        | "banktransfer",
      items: detailed.map((i) => ({ slug: i.slug, qty: i.qty, options: i.options ?? null })),
      notes: combinedNotes || null,
    };
    try {
      const result = await submitOrder({ data: payload });
      setOrderNumber(result.order_number);
      trackEvent("checkout_complete", { value: total, meta: { order_number: result.order_number } });
      clear();
    } catch (err) {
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
    }
  }

  return (
    <Layout>
      <PageHeader eyebrow="Checkout" title="Bestelling afronden." />
      <section className="py-12 lg:py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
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
                  <Input type="email" value={form.email} onChange={(v) => set("email", v)} maxLength={255} />
                </Field>
                <Field label="Telefoon" required error={showErrors ? errors.phone : null}>
                  <Input type="tel" value={form.phone} onChange={(v) => set("phone", v)} maxLength={20} />
                </Field>
              </div>
              <Field label="Adres + huisnummer" required error={showErrors ? errors.address : null}>
                <Input value={form.address} onChange={(v) => set("address", v)} maxLength={200} />
              </Field>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Postcode" required error={showErrors ? errors.postal : null}>
                  <Input value={form.postal} onChange={(v) => set("postal", v)} maxLength={10} />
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

              {hasEcrosser && (
                <div className="space-y-3">
                  <p className="text-sm text-foreground/60">
                    Bij elke aankoop van een e-crosser kies je hoe je wilt betalen:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "deposit" as Plan,
                        label: "50% aanbetaling nu",
                        sub: `${formatPrice(deposit)} nu, ${formatPrice(remainder)} bij levering`,
                      },
                      {
                        id: "on-delivery" as Plan,
                        label: "Volledige betaling bij levering",
                        sub: `${formatPrice(total)} bij ophalen of bezorging`,
                      },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => set("plan", p.id)}
                        className={`text-left rounded-2xl border p-4 transition ${
                          form.plan === p.id
                            ? "border-brand bg-brand/5 glow-brand"
                            : "border-border bg-background hover:border-brand/60"
                        }`}
                      >
                        <div className="font-semibold">{p.label}</div>
                        <div className="text-xs text-foreground/60 mt-1">{p.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(!hasEcrosser || form.plan === "deposit") && (
                <div className="space-y-3">
                  <h3 className="font-display text-lg font-semibold mt-2">
                    {hasEcrosser ? "Hoe wil je de aanbetaling voldoen?" : "Betaalmethode"}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { id: "mollie", label: "Online betalen", sub: "iDEAL, Bancontact, creditcard, PayPal via Mollie", featured: true },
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
              )}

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

            {error && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/5 p-4 text-sm text-red-500">
                {error}
              </div>
            )}

            <div className="rounded-2xl border border-border bg-surface/60 p-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-foreground/70">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-brand" /> Veilig betalen via iDEAL</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-brand" /> 14 dagen bedenktijd</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-brand" /> Fabrieksgarantie</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-brand" /> 4.8/5 klanten</span>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={submit}
              className="w-full inline-flex items-center justify-center gap-2 h-14 rounded-full bg-brand text-brand-foreground font-semibold text-lg hover:opacity-90 transition glow-brand disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />}
              Bestelling plaatsen — {formatPrice(hasEcrosser && form.plan === "deposit" ? deposit : hasEcrosser && form.plan === "on-delivery" ? 0 : total)}
              {hasEcrosser && form.plan === "on-delivery" && " (bij levering)"}
            </button>
            <p className="text-xs text-foreground/50 text-center -mt-2">
              We nemen binnen 1 werkdag persoonlijk contact op om levering af te stemmen.
            </p>
          </div>

          <aside className="rounded-3xl border border-border bg-surface p-7 h-fit lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-semibold">Overzicht</h2>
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
            <dl className="mt-6 space-y-2 text-sm border-t border-border pt-5">
              <div className="flex justify-between"><dt className="text-foreground/60">Subtotaal</dt><dd>{formatPrice(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-foreground/60">Bezorging</dt><dd className="text-brand">Op afspraak</dd></div>
              {hasEcrosser && form.plan === "deposit" && (
                <>
                  <div className="flex justify-between pt-2 border-t border-border"><dt className="text-foreground/60">Aanbetaling nu (50%)</dt><dd className="font-semibold">{formatPrice(deposit)}</dd></div>
                  <div className="flex justify-between"><dt className="text-foreground/60">Restant bij levering</dt><dd>{formatPrice(remainder)}</dd></div>
                </>
              )}
              {hasEcrosser && form.plan === "on-delivery" && (
                <div className="flex justify-between pt-2 border-t border-border"><dt className="text-foreground/60">Betaling</dt><dd className="font-semibold">Bij levering</dd></div>
              )}
            </dl>
            <div className="mt-5 pt-5 border-t border-border flex justify-between items-end">
              <span className="text-xs uppercase tracking-wider text-foreground/60">Totaal</span>
              <span className="font-display text-2xl font-semibold">{formatPrice(total)}</span>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-foreground/50">
              <ShieldCheck className="size-3.5" /> Veilig afrekenen — gegevens versleuteld.
            </div>
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-foreground/60 mb-3">
                Liever eerst even bellen? Geen aanbetaling, geen verplichting.
              </p>
              <CallbackButton source="checkout" variant="outline" className="w-full" />
            </div>
          </aside>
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
}) {
  return (
    <input
      type={props.type ?? "text"}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      maxLength={props.maxLength}
      className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
    />
  );
}
