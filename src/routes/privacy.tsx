import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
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
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#webpage`, url, name: TITLE, description: DESC, isPartOf: { "@id": "https://ewaves.nl/#website" } }),
      }],
    };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const { company } = useSiteContent();
  const updated = "10 december 2026";

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
      <EcPageHero
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Privacy" }]}
        eyebrow="Privacy & beveiliging"
        title="Helder over jouw gegevens."
        accent="jouw gegevens"
        intro={`Deze pagina wordt onderhouden door ${company.name} en beschrijft hoe wij omgaan met persoonsgegevens en beveiliging van onze website en bestellingen. Geen certificering of onafhankelijke audit — gewoon transparant uitgelegd.`}
      />

      <section className="ec-container">
        <div className="ec-article prose ec-legal">
          <p className="ec-article-meta">
            Laatst bijgewerkt: {updated}
          </p>

          <Section title="Wie zijn wij">
            <p>
              {company.name} ({company.address_line1}, {company.postal_code} {company.city},{" "}
              {company.country}) is verwerkingsverantwoordelijke voor de gegevens die je via deze
              website met ons deelt. Vragen? Mail{" "}
              <a href={`mailto:${company.email}`}>
                {company.email}
              </a>{" "}
              of bel{" "}
              <a href={`tel:${company.phone.replace(/\s/g, "")}`}>
                {company.phone}
              </a>
              .
            </p>
          </Section>

          <Section title="Welke gegevens verzamelen wij">
            <ul>
              <li>
                <strong>Account & bestellingen:</strong> naam, e-mailadres, telefoonnummer,
                bezorg- en factuuradres, bestelhistorie en factuurgegevens.
              </li>
              <li>
                <strong>Contact:</strong> berichten die je via het contactformulier, WhatsApp of
                e-mail verstuurt.
              </li>
              <li>
                <strong>Website-gebruik:</strong> bezoekstatistieken, gebruikte apparaten en,
                wanneer je privacykeuze dat toestaat, klikken en acties om de site te verbeteren.
              </li>
            </ul>
          </Section>

          <Section title="Waarvoor gebruiken wij die gegevens">
            <ul>
              <li>Het uitvoeren en bezorgen van je bestelling en bijbehorende service.</li>
              <li>Het beantwoorden van vragen en het maken van afspraken in de werkplaats.</li>
              <li>Het opstellen van facturen en het voldoen aan onze wettelijke (fiscale) bewaarplicht.</li>
              <li>Het beveiligen en verbeteren van de website.</li>
            </ul>
            <p>Wij verkopen jouw gegevens niet en gebruiken ze niet voor profilering.</p>
          </Section>

          <Section title="Beveiliging">
            <ul>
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
            <ul>
              <li>Hosting, statistieken & gegevensopslag: Lovable / Cloudflare.</li>
              <li>Cookievrije websitestatistieken: Rampify.</li>
              <li>Bezorging: door {company.name} zelf of een transportpartner die wij selecteren.</li>
              <li>E-mail: onze e-mailprovider voor bestel- en contactberichten.</li>
            </ul>
            <p className="text-sm">
              Een actuele lijst van betaaldiensten en koeriers ontvang je op verzoek via{" "}
              <a href={`mailto:${company.email}`}>
                {company.email}
              </a>
              .
            </p>
          </Section>

          <Section title="Cookies & analytics">
            <p>
              Noodzakelijke cookies en lokale opslag houden de site, winkelwagen en het inloggen
              werkend. De hostingcookie houdt je tijdens je bezoek op dezelfde websiteversie en
              wordt niet door de cookiebanner geblokkeerd. We gebruiken geen advertentietags.
            </p>
            <p>
              Lovable telt bezoeken zonder je te identificeren. Bezochte pagina’s, tijd op de
              pagina, laadsnelheid en foutmeldingen blijven daarbij meetellen, ook bij weigeren.
              In de EU/EER, het Verenigd Koninkrijk, Zwitserland, Canada en wanneer je locatie
              onbekend is, wachten klikken en andere acties op je keuze. Elders zijn ze actief
              totdat je weigert. In Canada buiten Quebec kunnen tags die uitsluitend via
              Consent Mode worden gestuurd actief blijven totdat je weigert.
            </p>
            <p>
              Onze eigen EWaves-statistieken volgen je analytische privacykeuze en bewaren
              alleen wanneer die keuze het toestaat een willekeurige bezoekerscode in lokale
              opslag en een sessiecode in sessieopslag. Deze codes zijn geen naam of e-mailadres.
              Je kunt je keuze op iedere pagina wijzigen via Cookie-instellingen. Een weigering
              wordt 183 dagen bewaard; toestemming 365 dagen. Het privacysignaal van je browser
              (Global Privacy Control) gaat altijd voor en schakelt analytische tracking uit.
            </p>
          </Section>

          <Section title="Cookievrije statistieken (Rampify)">
            <p>
              Daarnaast gebruiken we Rampify om te zien via welke bron bezoekers binnenkomen en
              welke pagina’s tot contact of een bestelling leiden. Rampify registreert
              paginabezoeken, uitgaande klikken en conversies: een verzonden contactformulier of
              terugbelverzoek, een klik op WhatsApp of ons telefoonnummer, een aangevraagde
              proefrit en een afgeronde bestelling. Daarbij worden geen persoonsgegevens
              meegestuurd. Deze meting plaatst geen cookies en valt daarom buiten de
              cookiebanner. Op de inlog- en beheerpagina’s is ze niet actief.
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
              <a href={`mailto:${company.email}`}>
                {company.email}
              </a>
              ; wij reageren binnen 30 dagen.
            </p>
          </Section>

          <Section title="Een beveiligingsprobleem melden">
            <p>
              Denk je dat je een kwetsbaarheid hebt gevonden in onze website of webshop? Mail
              ons via{" "}
              <a href={`mailto:${company.email}`}>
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

          <p className="!mt-12 pt-8 border-t border-[var(--header-border)] text-sm">
            Meer weten over service, garantie en levering? Bekijk{" "}
            <Link to="/service">
              Service & garantie
            </Link>{" "}
            of neem{" "}
            <Link to="/contact">
              contact
            </Link>{" "}
            op.
          </p>
        </div>
      </section>
      </div>
    </Layout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h2>{title}</h2>
      {children}
    </>
  );
}
