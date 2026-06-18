import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { useSiteContent } from "@/lib/site-content";

export const Route = createFileRoute("/privacy")({
  head: () => {
    const url = "https://ewaves.nl/privacy";
    const TITLE = "Privacy & beveiliging | EWaves";
    const DESC =
      "Hoe EWaves omgaat met jouw gegevens: welke data we verzamelen, hoe we die beveiligen, welke partijen we gebruiken en hoe je een verzoek kunt indienen.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const { company } = useSiteContent();
  const updated = "18 juni 2026";

  return (
    <Layout>
      <PageHeader
        eyebrow="Privacy & beveiliging"
        title="Helder over jouw gegevens."
        description={`Deze pagina wordt onderhouden door ${company.name} en beschrijft hoe wij omgaan met persoonsgegevens en beveiliging van onze website en bestellingen. Geen certificering of onafhankelijke audit — gewoon transparant uitgelegd.`}
      />

      <section className="py-20 bg-background">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 space-y-12">
          <p className="text-xs uppercase tracking-[0.25em] text-foreground/50">
            Laatst bijgewerkt: {updated}
          </p>

          <Section title="Wie zijn wij">
            <p>
              {company.name} ({company.address_line1}, {company.postal_code} {company.city},{" "}
              {company.country}) is verwerkingsverantwoordelijke voor de gegevens die je via deze
              website met ons deelt. Vragen? Mail{" "}
              <a className="text-brand hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>{" "}
              of bel{" "}
              <a className="text-brand hover:underline" href={`tel:${company.phone.replace(/\s/g, "")}`}>
                {company.phone}
              </a>
              .
            </p>
          </Section>

          <Section title="Welke gegevens verzamelen wij">
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Account & bestellingen:</strong> naam, e-mailadres, telefoonnummer,
                bezorg- en factuuradres, bestelhistorie en factuurgegevens.
              </li>
              <li>
                <strong>Contact:</strong> berichten die je via het contactformulier, WhatsApp of
                e-mail verstuurt.
              </li>
              <li>
                <strong>Website-gebruik:</strong> beperkte, geanonimiseerde statistieken
                (pageviews, gebruikte apparaten) om de site te verbeteren.
              </li>
            </ul>
          </Section>

          <Section title="Waarvoor gebruiken wij die gegevens">
            <ul className="list-disc pl-5 space-y-2">
              <li>Het uitvoeren en bezorgen van je bestelling en bijbehorende service.</li>
              <li>Het beantwoorden van vragen en het maken van afspraken in de werkplaats.</li>
              <li>Het opstellen van facturen en het voldoen aan onze wettelijke (fiscale) bewaarplicht.</li>
              <li>Het beveiligen en verbeteren van de website.</li>
            </ul>
            <p>Wij verkopen jouw gegevens niet en gebruiken ze niet voor profilering.</p>
          </Section>

          <Section title="Beveiliging">
            <ul className="list-disc pl-5 space-y-2">
              <li>De website draait volledig over HTTPS.</li>
              <li>
                Toegang tot het admin- en factuursysteem is afgeschermd met inloggen en
                rolgebaseerde rechten. Alleen geautoriseerde medewerkers van {company.name}{" "}
                hebben toegang tot bestel- en klantgegevens.
              </li>
              <li>
                Wachtwoorden worden niet door ons opgeslagen — authenticatie verloopt via onze
                hostingprovider die wachtwoorden versleuteld bewaart.
              </li>
              <li>
                Database-toegang is op rij-niveau beperkt: een klant kan alleen zijn eigen
                bestellingen en gegevens zien.
              </li>
            </ul>
          </Section>

          <Section title="Verwerkers & partijen waar wij mee werken">
            <p>
              Voor het laten functioneren van de webshop schakelen wij een aantal verwerkers in.
              Met elk van deze partijen hebben wij waar nodig een verwerkersovereenkomst.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Hosting & database: Supabase / Cloudflare (EU-regio waar mogelijk).</li>
              <li>Bezorging: door {company.name} zelf of een transportpartner die wij selecteren.</li>
              <li>E-mail: onze e-mailprovider voor bestel- en contactberichten.</li>
            </ul>
            <p className="text-sm text-foreground/60">
              Een actuele lijst van betaaldiensten en koeriers ontvang je op verzoek via{" "}
              <a className="text-brand hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>
              .
            </p>
          </Section>

          <Section title="Cookies & analytics">
            <p>
              Wij gebruiken functionele cookies (voor o.a. winkelwagen en inloggen) en beperkte,
              geanonimiseerde gebruiksstatistieken. Wij plaatsen geen advertentie- of
              trackingcookies van derden voor marketing.
            </p>
          </Section>

          <Section title="Bewaartermijnen">
            <p>
              Bestel- en factuurgegevens bewaren wij ten minste 7 jaar in verband met de
              fiscale bewaarplicht. Contactberichten worden verwijderd zodra wij ze niet meer
              nodig hebben voor de afhandeling.
            </p>
          </Section>

          <Section title="Jouw rechten">
            <p>
              Je hebt het recht om jouw gegevens in te zien, te corrigeren of te laten
              verwijderen, en om bezwaar te maken tegen de verwerking. Stuur een verzoek naar{" "}
              <a className="text-brand hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>
              ; wij reageren binnen 30 dagen.
            </p>
          </Section>

          <Section title="Een beveiligingsprobleem melden">
            <p>
              Denk je dat je een kwetsbaarheid hebt gevonden in onze website of webshop? Mail
              ons via{" "}
              <a className="text-brand hover:underline" href={`mailto:${company.email}`}>
                {company.email}
              </a>{" "}
              met details. Wij vragen je om de kwetsbaarheid niet te misbruiken en niet te
              delen voordat wij die hebben kunnen oplossen.
            </p>
          </Section>

          <Section title="Wijzigingen">
            <p>
              Wij kunnen deze pagina bijwerken wanneer onze werkwijze of onderliggende diensten
              wijzigen. De datum bovenaan geeft aan wanneer de laatste wijziging plaatsvond.
            </p>
          </Section>

          <div className="pt-8 border-t border-border text-sm text-foreground/60">
            Meer weten over service, garantie en levering? Bekijk{" "}
            <Link to="/service" className="text-brand hover:underline">
              Service & garantie
            </Link>{" "}
            of neem{" "}
            <Link to="/contact" className="text-brand hover:underline">
              contact
            </Link>{" "}
            op.
          </div>
        </div>
      </section>
    </Layout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="text-foreground/80 leading-relaxed space-y-3">{children}</div>
    </div>
  );
}
