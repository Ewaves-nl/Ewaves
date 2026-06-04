import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — EWaves" },
      {
        name: "description",
        content:
          "Neem contact op met EWaves voor advies, een proefrit of een afspraak in onze showroom in Heemstede.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <Layout>
      <PageHeader
        eyebrow="Contact"
        title="Laat van je horen."
        description="Bezoek is uitsluitend op afspraak. Bel, app, mail of stuur het formulier — wij reageren snel."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-2xl font-semibold mb-6">EWaves / LB2Wielers</h2>
            <ul className="space-y-5 text-foreground/80">
              <Info icon={MapPin} title="Adres">
                Cruquiusweg 114A-04<br />2103 LT Heemstede
              </Info>
              <Info icon={Mail} title="E-mail">
                <a href="mailto:info@ewaves.nl" className="hover:text-brand">info@ewaves.nl</a>
              </Info>
              <Info icon={Phone} title="Telefoon">
                <a href="tel:+31639291034" className="hover:text-brand">+31 6 39291034</a>
              </Info>
              <Info icon={MessageCircle} title="WhatsApp">
                <a
                  href="https://wa.me/31639291034"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand"
                >
                  Start chat
                </a>
              </Info>
            </ul>
            <p className="mt-8 text-sm text-foreground/60 max-w-md">
              Bezoek uitsluitend op afspraak, zodat er voldoende tijd is voor een goede
              indruk en persoonlijke uitleg.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="rounded-3xl border border-border bg-surface p-8 lg:p-10 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold">Neem contact op</h2>
            <Field label="Naam" required>
              <input
                required
                className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
              />
            </Field>
            <Field label="E-mailadres / telefoon" required>
              <input
                required
                className="w-full bg-background border border-border rounded-xl h-12 px-4 focus:border-brand outline-none"
              />
            </Field>
            <Field label="Bericht / vraag" required>
              <textarea
                required
                rows={5}
                className="w-full bg-background border border-border rounded-xl p-4 focus:border-brand outline-none resize-none"
              />
            </Field>
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              {sent ? "Bericht verstuurd ✓" : "Verstuur bericht"}
            </button>
            <p className="text-xs text-foreground/40 text-center">
              Wij reageren doorgaans binnen één werkdag.
            </p>
          </form>
        </div>
      </section>
    </Layout>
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
