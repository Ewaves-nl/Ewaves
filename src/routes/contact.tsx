import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { submitContactMessage } from "@/lib/contact.functions";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Clock,
  Instagram,
  Calendar,
  Wrench,
  ShieldCheck,
  Zap,
} from "lucide-react";


const PHONE_DISPLAY = "+31 6 13793079";
const PHONE_TEL = "+31613793079";
const WHATSAPP = "31613793079";
const EMAIL = "info@ewaves.nl";

export const Route = createFileRoute("/contact")({
  head: () => {
    const url = "https://ewaves.nl/contact";
    const TITLE = "Contact EWaves — bel, app of plan een proefrit | E-crosser specialist";
    const DESC = "Direct contact met dé #1 e-crosser dealer van Nederland. Bel, WhatsApp of plan een proefrit in onze showroom in Heemstede. Persoonlijk advies van echte specialisten in elektrische crossmotoren.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ContactPage",
              "@id": `${url}#contactpage`,
              name: "Contact EWaves",
              url,
              mainEntity: {
                "@type": "Organization",
                name: "EWaves",
                email: EMAIL,
                telephone: PHONE_TEL,
                address: { "@type": "PostalAddress", addressLocality: "Heemstede", addressCountry: "NL" },
                contactPoint: [{
                  "@type": "ContactPoint",
                  telephone: PHONE_TEL,
                  contactType: "customer service",
                  areaServed: ["NL", "BE", "DE"],
                  availableLanguage: ["Dutch", "English"],
                }],
              },
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: [
                { "@type": "Question", name: "Hoe snel reageert EWaves op een bericht?", acceptedAnswer: { "@type": "Answer", text: "Op werkdagen reageren we binnen 2 uur via WhatsApp of e-mail. Bellen tijdens openingstijden geeft direct antwoord." } },
                { "@type": "Question", name: "Kan ik langskomen voor een proefrit?", acceptedAnswer: { "@type": "Answer", text: "Ja, in onze showroom in Heemstede staan meerdere modellen klaar. Plan vooraf via WhatsApp of het contactformulier zodat we tijd voor je vrij kunnen maken." } },
                { "@type": "Question", name: "Wat zijn de openingstijden?", acceptedAnswer: { "@type": "Answer", text: "Maandag t/m vrijdag van 09:30 tot 17:00. Zaterdag alleen op afspraak." } },
                { "@type": "Question", name: "Leveren jullie ook naar België en Duitsland?", acceptedAnswer: { "@type": "Answer", text: "Ja, we leveren gratis in Nederland, België en Duitsland. Kenteken- en homologatiepapieren worden meegeleverd." } },
                { "@type": "Question", name: "Kan ik ook een offerte per e-mail krijgen?", acceptedAnswer: { "@type": "Answer", text: "Zeker. Mail naar info@ewaves.nl met je gewenste model en gebruik, en je ontvangt binnen 1 werkdag een persoonlijk voorstel." } },
              ],
            },
          ],
        }),
      }],
    };
  },
  component: Contact,
});

type Topic = "Proefrit" | "Modeladvies" | "Service & reparatie" | "Onderdelen" | "Anders";

function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [topic, setTopic] = useState<Topic>("Proefrit");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await submitContactMessage({ data: { name, email, phone, topic, message } });
      setSent(true);
    } catch {
      // no-op; UI stays on form
    } finally {
      setSending(false);
    }
  }



  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
      </div>
      <PageHeader
        eyebrow="Contact"
        title="Even contact opnemen?"
        description="Voor advies, een proefrit of een vraag over service: bel, app of mail. We reageren snel en denken graag met je mee."
      />

      {/* QUICK CONTACT CARDS — direct trust + actie */}
      <section className="py-14 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid md:grid-cols-3 gap-4">
          <QuickCard
            icon={Phone}
            label="Bel direct"
            value={PHONE_DISPLAY}
            sub="Ma–za bereikbaar"
            href={`tel:${PHONE_TEL}`}
            primary
          />
          <QuickCard
            icon={MessageCircle}
            label="WhatsApp"
            value="Stuur een appje"
            sub="Antwoord binnen 30 min"
            href={`whatsapp://send?phone=${WHATSAPP}&text=${encodeURIComponent(
              "Hi EWaves, ik heb een vraag over"
            )}`}
          />
          <QuickCard
            icon={Calendar}
            label="Plan een proefrit"
            value="Boek een tijdslot"
            sub="Gratis & vrijblijvend"
            href="#contactform"
          />
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="py-6 border-y border-border bg-surface/50">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <TrustItem icon={Zap} text="Specialist in elektrische crossmotoren" />
          <TrustItem icon={Wrench} text="Eigen werkplaats & service" />
          <TrustItem icon={ShieldCheck} text="Garantie op elk model" />
          <TrustItem icon={Clock} text="Reactie binnen 1 werkdag" />
        </div>
      </section>

      {/* MAIN — info + form */}
      <section className="py-20 bg-background" id="contactform">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12">
          {/* LEFT: details */}
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              Showroom & werkplaats
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold mb-8 leading-tight">
              Kom langs in Heemstede.
            </h2>

            <ul className="space-y-5 text-foreground/80">
              <Info icon={MapPin} title="Adres">
                Cruquiusweg 114A-04<br />2103 LT Heemstede
                <div className="text-sm text-foreground/50 mt-1">Bezoek uitsluitend op afspraak</div>
              </Info>
              <Info icon={Phone} title="Telefoon">
                <a href={`tel:${PHONE_TEL}`} className="hover:text-brand font-semibold text-foreground">
                  {PHONE_DISPLAY}
                </a>
              </Info>
              <Info icon={MessageCircle} title="WhatsApp">
                <a
                  href={`whatsapp://send?phone=${WHATSAPP}`}
                  className="hover:text-brand font-semibold text-foreground"
                >
                  Chat met een specialist
                </a>
              </Info>
              <Info icon={Mail} title="E-mail">
                <a href={`mailto:${EMAIL}`} className="hover:text-brand font-semibold text-foreground">
                  {EMAIL}
                </a>
              </Info>
              <Info icon={Clock} title="Openingstijden (op afspraak)">
                Maandag t/m vrijdag — 09:00 – 18:00<br />
                Zaterdag — 10:00 – 17:00<br />
                Zondag — gesloten
              </Info>
            </ul>

            <div className="mt-10 pt-8 border-t border-border">
              <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-4">
                Volg EWaves
              </div>
              <div className="flex gap-3">
                <Social href="https://instagram.com/ewaves.nl" label="Instagram" icon={Instagram} />
                <Social href="https://tiktok.com/@ewaves.nl" label="TikTok" />
                <Social href="https://youtube.com/@ewaves" label="YouTube" />
              </div>
            </div>
          </div>

          {/* RIGHT: form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-border bg-surface p-8 lg:p-10 space-y-5 h-fit"
          >
            <div>
              <h2 className="font-display text-2xl font-semibold">Stuur ons een bericht</h2>
              <p className="text-sm text-foreground/60 mt-2">
                Laat hieronder een bericht achter — we komen er snel op terug.
              </p>
            </div>

            <div>
              <span className="block text-xs uppercase tracking-wider text-foreground/60 mb-2">
                Onderwerp
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(["Proefrit", "Modeladvies", "Service & reparatie", "Onderdelen", "Anders"] as Topic[]).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`h-10 px-3 rounded-full text-xs font-medium border transition ${
                        topic === t
                          ? "bg-brand text-brand-foreground border-brand"
                          : "border-border text-foreground/70 hover:border-brand/60 hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Naam" required>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
                />
              </Field>
              <Field label="Telefoon" required>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={20}
                  className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
                />
              </Field>
            </div>

            <Field label="E-mailadres" required>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
                className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
              />
            </Field>

            <Field label={`Bericht — ${topic.toLowerCase()}`} required>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1000}
                placeholder={
                  topic === "Proefrit"
                    ? "Welk model wil je proefrijden en wanneer komt het je uit?"
                    : "Vertel waar we je mee kunnen helpen."
                }
                className="w-full bg-background border border-border rounded-xl p-4 focus:border-brand outline-none resize-none"
              />
            </Field>

            <button
              type="submit"
              disabled={sent || sending}
              className="w-full h-14 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand text-base disabled:opacity-70"
            >
              {sent ? "Bericht verstuurd — we bellen je snel ✓" : sending ? "Versturen..." : "Verstuur bericht"}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-foreground/50">
              <ShieldCheck className="size-3.5" />
              Reactie binnen 1 werkdag — meestal sneller.
            </div>
          </form>

        </div>
      </section>
    </Layout>
  );
}

function QuickCard({
  icon: Icon,
  label,
  value,
  sub,
  href,
  external,
  primary,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  href: string;
  external?: boolean;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`group relative rounded-2xl border p-6 transition-all hover:-translate-y-0.5 ${
        primary
          ? "border-brand/50 bg-brand/5 hover:border-brand glow-brand"
          : "border-border bg-surface hover:border-brand/60"
      }`}
    >
      <div className="flex items-start gap-4">
        <span
          className={`size-12 rounded-full flex items-center justify-center shrink-0 transition ${
            primary
              ? "bg-brand text-brand-foreground"
              : "bg-background text-brand border border-border group-hover:border-brand/60"
          }`}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-[0.2em] text-foreground/50">{label}</div>
          <div className="mt-1 font-display text-xl font-semibold truncate">{value}</div>
          <div className="text-xs text-foreground/60 mt-1">{sub}</div>
        </div>
      </div>
    </a>
  );
}

function TrustItem({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="flex items-center gap-3 text-foreground/70">
      <Icon className="size-4 text-brand shrink-0" />
      <span>{text}</span>
    </div>
  );
}

function Info({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="size-10 rounded-full border border-border flex items-center justify-center text-brand shrink-0">
        <Icon className="size-4" />
      </span>
      <div>
        <div className="text-xs uppercase tracking-wider text-foreground/50">{title}</div>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

function Social({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-brand hover:text-brand transition"
    >
      {Icon && <Icon className="size-4" />}
      {label}
    </a>
  );
}

function Field({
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
      <span className="block text-xs uppercase tracking-wider text-foreground/60 mb-2">
        {label} {required && <span className="text-brand">*</span>}
      </span>
      {children}
    </label>
  );
}
