import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { SectionHead } from "@/components/site/EcSection";
import { EcVideo } from "@/components/site/EcMedia";
import showroomVideo from "@/assets/altis-sigma-showroom.mp4.asset.json";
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
  Navigation,
  Send,
  type LucideIcon,
} from "lucide-react";


const PHONE_DISPLAY = "+31 6 13793079";
const PHONE_TEL = "+31613793079";
const WHATSAPP = "31613793079";
const EMAIL = "info@ewaves.nl";
const ADDRESS = "Cruquiusweg 114A-04, 2103 LT Heemstede";
const ROUTE_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS)}`;

export const Route = createFileRoute("/contact")({
  head: () => {
    const url = "https://ewaves.nl/contact";
    const TITLE = "Contact EWaves — bel, app of plan een proefrit";
    const DESC = "Direct contact met EWaves in Heemstede. Bel, WhatsApp of plan een proefrit in onze showroom in Heemstede.";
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
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
          eyebrow="Contact"
          title="Contact en showroom in Heemstede"
          accent="Contact"
          tagline="Even contact opnemen?"
          intro="Voor advies, een proefrit of een vraag over service: bel, app of mail. We reageren snel en denken graag met je mee."
        />

        {/* QUICK CONTACT CARDS */}
        <section className="pt-10">
          <div className="ec-container ec-contact-top">
            <div className="ec-card-grid is-single">
            <QuickCard icon={Phone} label="Bel direct" value={PHONE_DISPLAY} sub="Ma–za bereikbaar" href={`tel:${PHONE_TEL}`} primary />
            <QuickCard
              icon={MessageCircle}
              label="WhatsApp"
              value="Stuur een appje"
              sub="Antwoord binnen 30 min"
              href={`whatsapp://send?phone=${WHATSAPP}&text=${encodeURIComponent("Hi EWaves, ik heb een vraag over")}`}
            />
            <QuickCard icon={Calendar} label="Plan een proefrit" value="Boek een tijdslot" sub="Gratis & vrijblijvend" href="#contactform" />
            </div>
            <div className="ec-contact-media">
              <EcVideo src={showroomVideo.url} label="Video uit de EWaves showroom in Heemstede" />
              <span className="ec-contact-media-tag"><MapPin aria-hidden="true" />Showroom &amp; werkplaats · Heemstede</span>
            </div>
          </div>
          <div className="ec-container mt-4">
            <div className="ec-trust-row">
              <TrustItem icon={Zap} text="Specialist in elektrische crossmotoren" />
              <TrustItem icon={Wrench} text="Eigen werkplaats & service" />
              <TrustItem icon={ShieldCheck} text="Garantie volgens fabrikant" />
              <TrustItem icon={Clock} text="Reactie binnen 1 werkdag" />
            </div>
          </div>
        </section>

        {/* MAIN — info + form */}
        <section className="ec-section mt-16 scroll-mt-28" id="contactform">
          <div className="ec-container ec-split is-top">
            {/* LEFT: details */}
            <div>
              <SectionHead eyebrow="Showroom & werkplaats" title="Kom langs in Heemstede." accent="Heemstede" />
              <ul className="ec-contact-list">
                <Info icon={MapPin} title="Adres">
                  Cruquiusweg 114A-04<br />2103 LT Heemstede
                  <span className="ec-contact-note">Bezoek uitsluitend op afspraak</span>
                </Info>
                <Info icon={Phone} title="Telefoon">
                  <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
                </Info>
                <Info icon={MessageCircle} title="WhatsApp">
                  <a href={`whatsapp://send?phone=${WHATSAPP}`}>Chat met een specialist</a>
                </Info>
                <Info icon={Mail} title="E-mail">
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </Info>
                <Info icon={Clock} title="Openingstijden (op afspraak)">
                  Maandag t/m vrijdag — 09:00 – 18:00<br />
                  Zaterdag — 10:00 – 17:00<br />
                  Zondag — gesloten
                </Info>
              </ul>

              <div className="ec-panel is-accent mt-6">
                <p className="ec-eyebrow">Route</p>
                <h3 className="mt-2.5">{ADDRESS}</h3>
                <p>Bezoek uitsluitend op afspraak. Open de route in Google Maps.</p>
                <div className="ec-panel-actions !mt-5">
                  <a href={ROUTE_URL} target="_blank" rel="noopener noreferrer" className="ec-action ec-outline">
                    <span><Navigation aria-hidden="true" />Plan je route</span>
                  </a>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-[var(--header-border)]">
                <p className="ec-eyebrow !text-[var(--header-muted)] mb-4">Volg EWaves</p>
                <div className="ec-chip-wrap">
                  <Social href="https://instagram.com/ewaves.nl" label="Instagram" icon={Instagram} />
                  <Social href="https://tiktok.com/@ewaves.nl" label="TikTok" />
                  <Social href="https://youtube.com/@ewaves" label="YouTube" />
                </div>
              </div>
            </div>

            {/* RIGHT: form */}
            <form onSubmit={handleSubmit} className="ec-panel is-outline ec-form-grid h-fit" data-testid="contact-form">
              <div>
                <h2 className="ec-bar-heading text-[24px]">Stuur ons een bericht</h2>
                <p className="mt-2 text-sm text-[var(--header-muted)]">
                  Laat hieronder een bericht achter — we komen er snel op terug.
                </p>
              </div>

              <div>
                <span className="ec-label">Onderwerp</span>
                <div className="ec-chip-wrap" role="group" aria-label="Onderwerp">
                  {(["Proefrit", "Modeladvies", "Service & reparatie", "Onderdelen", "Anders"] as Topic[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      aria-pressed={topic === t}
                      className={`ec-chip${topic === t ? " is-active" : ""}`}
                    >
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ec-form-grid cols-2">
                <Field label="Naam" required>
                  <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" className="ec-field" />
                </Field>
                <Field label="Telefoon" required>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" className="ec-field" />
                </Field>
              </div>

              <Field label="E-mailadres" required>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} autoComplete="email" className="ec-field" />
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
                  className="ec-field"
                />
              </Field>

              <button type="submit" disabled={sent || sending} className="ec-action ec-submit ec-full">
                <span>
                  {!sent && !sending && <Send aria-hidden="true" />}
                  {sent ? "Bericht verstuurd — we bellen je snel ✓" : sending ? "Versturen..." : "Verstuur bericht"}
                </span>
              </button>

              <p className="ec-summary-note !mt-0 inline-flex items-center justify-center gap-2">
                <ShieldCheck className="size-3.5 text-[var(--header-accent)]" aria-hidden="true" />
                Reactie binnen 1 werkdag — meestal sneller.
              </p>
            </form>
          </div>
        </section>
      </div>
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
  icon: LucideIcon;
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
      className={`ec-link-tile${primary ? " is-primary" : ""}`}
    >
      <div className="ec-tile-head">
        <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="ec-eyebrow">{label}</p>
          <h3>{value}</h3>
          <p>{sub}</p>
        </div>
      </div>
    </a>
  );
}

function TrustItem({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <span>
      <Icon aria-hidden="true" />
      {text}
    </span>
  );
}

function Info({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <li className="ec-contact-item">
      <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
      <div className="min-w-0">
        <small>{title}</small>
        <div className="ec-contact-value">{children}</div>
      </div>
    </li>
  );
}

function Social({ href, label, icon: Icon }: { href: string; label: string; icon?: LucideIcon }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="ec-chip gap-2">
      {Icon && <Icon className="size-4" aria-hidden="true" />}
      {label}
    </a>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="ec-label">
        {label} {required && <b>*</b>}
      </span>
      {children}
    </label>
  );
}
