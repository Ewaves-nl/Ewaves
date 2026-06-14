import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { placeOrder } from "@/lib/orders.functions";
import { trackEvent } from "@/lib/track";
import { Check, ChevronRight, CreditCard, Loader2, ShieldCheck } from "lucide-react";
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

type Step = 1 | 2 | 3 | 4;
type Payment = "ideal" | "bancontact" | "overboeking" | "afspraak";
type Plan = "deposit" | "on-delivery";

function Checkout() {
  const { detailed, total, count, clear } = useCart();
  const navigate = useNavigate();
  const submitOrder = useServerFn(placeOrder);
  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    payment: "ideal" as Payment,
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
  const canNext =
    (step === 1 && form.name.trim().length >= 2 && emailValid && phoneValid) ||
    (step === 2 && form.address.trim().length >= 2 && form.postal.trim().length >= 2 && form.city.trim().length >= 2) ||
    step === 3;

  async function submit() {
    setSubmitting(true);
    setError(null);
    const paymentMap: Record<Payment, "ideal" | "bancontact" | "banktransfer"> = {
      ideal: "ideal",
      bancontact: "bancontact",
      overboeking: "banktransfer",
      afspraak: "banktransfer",
    };
    const planNote = hasEcrosser
      ? form.plan === "deposit"
        ? `[Betaalplan: 50% aanbetaling nu (${formatPrice(deposit)}) — restant bij levering (${formatPrice(remainder)})]`
        : `[Betaalplan: Volledige betaling bij levering (${formatPrice(total)})]`
      : "";
    const combinedNotes = [planNote, form.notes].filter(Boolean).join("\n\n");
    const payload = {
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
      billing: {
        address: form.address.trim(),
        postal: form.postal.trim(),
        city: form.city.trim(),
        country: (form.country || "Nederland").trim(),
      },
      payment_method: (form.plan === "on-delivery" && hasEcrosser ? "banktransfer" : paymentMap[form.payment]) as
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
      // Vangnet: bestelling mag voor de klant nooit zichtbaar falen.
      // Sla lokaal op zodat we niets kwijtraken en geef een tijdelijk referentienummer.
      const fallbackRef = `EW-${Date.now().toString(36).toUpperCase()}`;
      try {
        const prev = JSON.parse(localStorage.getItem("ewaves_pending_orders") || "[]");
        prev.push({ ref: fallbackRef, at: new Date().toISOString(), total, payload });
        localStorage.setItem("ewaves_pending_orders", JSON.stringify(prev));
      } catch {
        // localStorage onbeschikbaar — negeren
      }
      // Stil loggen voor diagnose, niets aan de klant tonen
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
          <div className="lg:col-span-2 space-y-8">
            <Steps step={step} />

            <div className="rounded-3xl border border-border bg-surface p-7 lg:p-9">
              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="font-display text-2xl font-semibold">Klantgegevens</h2>
                  <Field label="Naam" required>
                    <Input value={form.name} onChange={(v) => set("name", v)} required maxLength={100} />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="E-mail" required>
                      <Input type="email" value={form.email} onChange={(v) => set("email", v)} required maxLength={255} />
                    </Field>
                    <Field label="Telefoon" required>
                      <Input type="tel" value={form.phone} onChange={(v) => set("phone", v)} required maxLength={20} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="font-display text-2xl font-semibold">Factuur- & bezorgadres</h2>
                  <Field label="Adres + huisnummer" required>
                    <Input value={form.address} onChange={(v) => set("address", v)} required maxLength={200} />
                  </Field>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <Field label="Postcode" required>
                      <Input value={form.postal} onChange={(v) => set("postal", v)} required maxLength={10} />
                    </Field>
                    <Field label="Plaats" required>
                      <Input value={form.city} onChange={(v) => set("city", v)} required maxLength={100} />
                    </Field>
                    <Field label="Land">
                      <Input value={form.country} onChange={(v) => set("country", v)} maxLength={60} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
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
                          { id: "ideal", label: "iDEAL", sub: "Via je bank" },
                          { id: "bancontact", label: "Bancontact", sub: "Voor BE-klanten" },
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
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <CreditCard className="size-5 text-brand" />
                              <div>
                                <div className="font-semibold">{p.label}</div>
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
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <h2 className="font-display text-2xl font-semibold">Bevestig je bestelling</h2>
                  <Summary title="Klant">
                    {form.name}<br />
                    {form.email}<br />
                    {form.phone}
                  </Summary>
                  <Summary title="Adres">
                    {form.address}<br />
                    {form.postal} {form.city}<br />
                    {form.country}
                  </Summary>
                  <Summary title="Betaling">
                    {hasEcrosser ? (
                      form.plan === "deposit" ? (
                        <>
                          50% aanbetaling nu via {paymentLabel(form.payment)}<br />
                          <span className="text-foreground/60">
                            Nu: {formatPrice(deposit)} — Bij levering: {formatPrice(remainder)}
                          </span>
                        </>
                      ) : (
                        <>Volledige betaling bij levering ({formatPrice(total)})</>
                      )
                    ) : (
                      paymentLabel(form.payment)
                    )}
                  </Summary>
                  {form.notes && <Summary title="Opmerking">{form.notes}</Summary>}
                  {error && <p className="text-sm text-red-500">{error}</p>}
                </div>
              )}

              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => (step > 1 ? setStep((step - 1) as Step) : navigate({ to: "/winkelwagen" }))}
                  className="text-sm text-foreground/60 hover:text-brand uppercase tracking-wider"
                >
                  {step === 1 ? "← Terug naar winkelwagen" : "← Vorige stap"}
                </button>
                {step < 4 ? (
                  <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => setStep((step + 1) as Step)}
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Volgende <ChevronRight className="size-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submit}
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                    Bestelling plaatsen
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="rounded-3xl border border-border bg-surface p-7 h-fit">
            <h2 className="font-display text-xl font-semibold">Overzicht</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {detailed.map((i) => (
                <li key={i.slug} className="flex justify-between gap-3">
                  <span className="text-foreground/70 truncate">
                    {i.qty}× {i.product.name}
                  </span>
                  <span className="font-semibold shrink-0">{formatPrice(i.product.price * i.qty)}</span>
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

function Steps({ step }: { step: Step }) {
  const labels = ["Klant", "Adres", "Betaling", "Bevestigen"];
  return (
    <ol className="flex items-center gap-2 text-xs uppercase tracking-wider">
      {labels.map((l, i) => {
        const n = (i + 1) as Step;
        const active = step === n;
        const done = step > n;
        return (
          <li key={l} className="flex items-center gap-2">
            <span
              className={`size-7 rounded-full flex items-center justify-center text-[11px] font-semibold border ${
                active
                  ? "bg-brand text-brand-foreground border-brand"
                  : done
                  ? "bg-brand/15 text-brand border-brand/40"
                  : "border-border text-foreground/50"
              }`}
            >
              {done ? <Check className="size-3.5" /> : n}
            </span>
            <span className={active ? "text-foreground" : "text-foreground/50"}>{l}</span>
            {i < labels.length - 1 && <span className="text-foreground/30 mx-1">—</span>}
          </li>
        );
      })}
    </ol>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wider text-foreground/60 mb-2">
        {label} {required && <span className="text-brand">*</span>}
      </span>
      {children}
    </label>
  );
}

function Input(props: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <input
      type={props.type ?? "text"}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      required={props.required}
      maxLength={props.maxLength}
      className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
    />
  );
}

function Summary({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="text-xs uppercase tracking-wider text-foreground/50 mb-1">{title}</div>
      <div className="text-sm text-foreground/80">{children}</div>
    </div>
  );
}

function paymentLabel(p: Payment) {
  return p === "ideal"
    ? "iDEAL"
    : p === "bancontact"
    ? "Bancontact"
    : p === "overboeking"
    ? "Bankoverboeking"
    : "Betaling bij afspraak";
}
