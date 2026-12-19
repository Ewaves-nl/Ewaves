import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { requestCallback } from "@/lib/callback.functions";
import { trackEvent } from "@/lib/track";
import { trackConversion } from "@/lib/rampify";
import { Check, Loader2, Phone, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { HoneypotField } from "@/components/site/HoneypotField";

export function CallbackButton({
  source,
  variant = "outline",
  className = "",
  label = "Reserveer en we bellen je",
}: {
  source: string;
  variant?: "outline" | "solid" | "ghost";
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const base = variant === "solid" ? "ec-action" : variant === "ghost" ? "ec-text-btn" : "ec-action ec-outline";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${base} ${className}`}>
        <span><Phone className="size-4" aria-hidden="true" />{label}</span>
      </button>
      {open && <CallbackModal source={source} onClose={() => setOpen(false)} />}
    </>
  );
}

function CallbackModal({ source, onClose }: { source: string; onClose: () => void }) {
  const { detailed, total } = useCart();
  const submit = useServerFn(requestCallback);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    preferred_time: "",
    note: "",
    website: "",
  });

  const phoneOk = form.phone.replace(/\D/g, "").length >= 6;
  const canSubmit = form.name.trim().length >= 2 && phoneOk && !submitting;

  async function send() {
    setSubmitting(true);
    setError(null);
    try {
      await submit({
        data: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim() || undefined,
          preferred_time: form.preferred_time.trim() || undefined,
          note: form.note.trim() || undefined,
          items: detailed.map((i) => ({
            slug: i.slug,
            name: i.product.name,
            qty: i.qty,
            price: i.product.price,
          })),
          total,
          source,
          website: form.website,
        },
      });
      trackEvent("callback_request", { value: total, meta: { source } });
      trackConversion("contact_callback");
      setDone(true);
    } catch {
      // Never pretend the request arrived: we would not know about it.
      setError("Je terugbelverzoek versturen is niet gelukt. Probeer het opnieuw, of bel ons direct op +31 6 13793079.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ec-overview ec-modal-backdrop" onClick={onClose}>
      <div className="ec-modal" role="dialog" aria-modal="true" aria-labelledby="callback-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} className="ec-icon-btn" aria-label="Sluiten">
          <X />
        </button>

        {done ? (
          <div className="text-center py-4">
            <div className="ec-status-icon"><Check /></div>
            <h2 id="callback-title" className="!pr-0">Bedankt!</h2>
            <p className="ec-modal-intro">
              We bellen je binnen één werkdag terug om alles persoonlijk door te nemen, geen
              verplichting, geen aanbetaling.
            </p>
            <button type="button" onClick={onClose} className="ec-action">
              <span>Sluiten</span>
            </button>
          </div>
        ) : (
          <>
            <h2 id="callback-title">We bellen je terug</h2>
            <p className="ec-modal-intro">
              Laat je nummer achter, dan bellen we je binnen één werkdag. Geen aanbetaling, geen
              verplichting.
            </p>

            <div className="ec-form-grid">
              <HoneypotField value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
              <Row label="Naam" required>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} className="ec-field" />
              </Row>
              <Row label="Telefoon" required>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} className="ec-field" />
              </Row>
              <Row label="E-mail (optioneel)">
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={200} className="ec-field" />
              </Row>
              <Row label="Wanneer kunnen we je het beste bereiken? (optioneel)">
                <input value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })} placeholder="Bijv. doordeweeks na het werk" maxLength={120} className="ec-field" />
              </Row>
              <Row label="Opmerking (optioneel)">
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} maxLength={500} className="ec-field" />
              </Row>
              {error && <p className="ec-alert" role="alert">{error}</p>}
              <button type="button" disabled={!canSubmit} onClick={send} className="ec-action ec-full">
                <span>{submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Phone aria-hidden="true" />}Stuur terugbelverzoek</span>
              </button>
              <p className="ec-summary-note">
                Door te versturen ga je akkoord dat we eenmalig contact opnemen over je interesse.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="ec-label">
        {label} {required && <b>*</b>}
      </span>
      {children}
    </label>
  );
}
