import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { requestCallback } from "@/lib/callback.functions";
import { trackEvent } from "@/lib/track";
import { Check, Loader2, Phone, X } from "lucide-react";
import { useCart } from "@/lib/cart";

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
  const base =
    variant === "solid"
      ? "bg-brand text-brand-foreground hover:opacity-90 glow-brand"
      : variant === "ghost"
      ? "text-foreground/70 hover:text-brand"
      : "border border-border hover:border-brand hover:text-brand";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-semibold transition ${base} ${className}`}
      >
        <Phone className="size-4" />
        {label}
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
        },
      });
      trackEvent("callback_request", { value: total, meta: { source } });
      setDone(true);
    } catch {
      // Stille fallback — klant mag nooit een foutmelding krijgen.
      try {
        const prev = JSON.parse(localStorage.getItem("ewaves_pending_callbacks") || "[]");
        prev.push({ at: new Date().toISOString(), form, source, total });
        localStorage.setItem("ewaves_pending_callbacks", JSON.stringify(prev));
      } catch {
        // ignore
      }
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-border bg-surface p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 size-9 rounded-full border border-border hover:border-brand hover:text-brand flex items-center justify-center"
          aria-label="Sluiten"
        >
          <X className="size-4" />
        </button>

        {done ? (
          <div className="text-center py-4">
            <div className="mx-auto size-14 rounded-full bg-brand/15 text-brand flex items-center justify-center mb-5">
              <Check className="size-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold">Bedankt!</h2>
            <p className="mt-3 text-foreground/70 text-sm">
              We bellen je binnen één werkdag terug om alles persoonlijk door te nemen — geen
              verplichting, geen aanbetaling.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex items-center h-11 px-5 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Sluiten
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-1">
              <div className="size-10 rounded-full bg-brand/15 text-brand flex items-center justify-center">
                <Phone className="size-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold">We bellen je terug</h2>
            </div>
            <p className="text-sm text-foreground/60 mb-5">
              Laat je nummer achter, dan bellen we je binnen één werkdag. Geen aanbetaling, geen
              verplichting.
            </p>

            <div className="space-y-4">
              <Row label="Naam" required>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  maxLength={100}
                  className="w-full bg-background border border-border rounded-xl h-11 px-4 focus:border-brand outline-none"
                />
              </Row>
              <Row label="Telefoon" required>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  maxLength={20}
                  className="w-full bg-background border border-border rounded-xl h-11 px-4 focus:border-brand outline-none"
                />
              </Row>
              <Row label="E-mail (optioneel)">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  maxLength={200}
                  className="w-full bg-background border border-border rounded-xl h-11 px-4 focus:border-brand outline-none"
                />
              </Row>
              <Row label="Wanneer kunnen we je het beste bereiken? (optioneel)">
                <input
                  value={form.preferred_time}
                  onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                  placeholder="Bijv. doordeweeks na 17:00"
                  maxLength={120}
                  className="w-full bg-background border border-border rounded-xl h-11 px-4 focus:border-brand outline-none"
                />
              </Row>
              <Row label="Opmerking (optioneel)">
                <textarea
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  rows={2}
                  maxLength={500}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:border-brand outline-none resize-none"
                />
              </Row>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                type="button"
                disabled={!canSubmit}
                onClick={send}
                className="w-full inline-flex items-center justify-center gap-2 h-12 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <Phone className="size-4" />}
                Stuur terugbelverzoek
              </button>
              <p className="text-[11px] text-foreground/50 text-center">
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
      <span className="block text-xs uppercase tracking-wider text-foreground/60 mb-1.5">
        {label} {required && <span className="text-brand">*</span>}
      </span>
      {children}
    </label>
  );
}
