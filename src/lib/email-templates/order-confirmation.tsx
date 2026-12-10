import { Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { ButtonLink, OrderLayout, OrderSummary, box, label, text, type OrderMailData } from "./order-shared";

const TITLES: Record<string, string> = {
  paid: "Bedankt, je betaling is ontvangen",
  authorized: "Je bestelling is goedgekeurd",
  banktransfer: "Bedankt voor je bestelling",
  afspraak: "Bedankt voor je bestelling",
};

function subject(data: Record<string, any>) {
  const nr = data["orderNumber"] ?? "";
  switch (data["variant"]) {
    case "paid": return `Betaling ontvangen: bestelling ${nr}`;
    case "authorized": return `Je bestelling ${nr} is goedgekeurd`;
    case "banktransfer": return `Bestelling ${nr}: betaalinstructies`;
    default: return `Bevestiging van je bestelling ${nr}`;
  }
}

const OrderConfirmation = (data: OrderMailData) => {
  const variant = data.variant ?? "paid";
  const first = (data.customerName ?? "").trim().split(/\s+/)[0];
  const hasBank = !!data.bank?.iban;
  return (
    <OrderLayout preview={subject(data)} title={TITLES[variant] ?? "Bedankt voor je bestelling"} company={data.company}>
      <Text style={text}>{first ? `Hallo ${first},` : "Hallo,"}</Text>

      {variant === "paid" && (
        <Text style={text}>
          We hebben je betaling van <strong>{data.total}</strong> ontvangen. We nemen binnen één werkdag persoonlijk contact met je op om de levering of het ophalen af te stemmen.
        </Text>
      )}
      {variant === "authorized" && (
        <Text style={text}>
          Je betaling via {data.methodLabel ?? "achteraf betalen"} is goedgekeurd. Je bestelling staat voor je klaar in ons systeem en we nemen binnen één werkdag contact met je op over de levering.
        </Text>
      )}
      {variant === "banktransfer" && (
        <>
          <Text style={text}>
            We hebben je bestelling ontvangen. Je hebt gekozen voor bankoverboeking: zodra het bedrag binnen is, nemen we contact met je op over de levering.
          </Text>
          <Section style={box}>
            <Text style={label}>Betaalinstructies</Text>
            {hasBank ? (
              <Text style={{ ...text, margin: 0 }}>
                Bedrag: <strong>{data.total}</strong><br />
                IBAN: <strong>{data.bank?.iban}</strong><br />
                {data.bank?.name ? <>Ten name van: <strong>{data.bank.name}</strong><br /></> : null}
                Omschrijving: <strong>{data.orderNumber}</strong>
              </Text>
            ) : (
              <Text style={{ ...text, margin: 0 }}>
                Bedrag: <strong>{data.total}</strong><br />
                Omschrijving: <strong>{data.orderNumber}</strong><br />
                We sturen je de bankgegevens persoonlijk toe. Je hoeft nu nog niets over te maken.
              </Text>
            )}
          </Section>
        </>
      )}
      {variant === "afspraak" && (
        <Text style={text}>
          We hebben je bestelling ontvangen. Je hebt gekozen voor betaling bij de afspraak (PIN of contant). We nemen binnen één werkdag contact met je op om een afspraak te plannen.
        </Text>
      )}

      <OrderSummary data={data} />

      {data.statusUrl ? (
        <>
          <ButtonLink href={data.statusUrl}>
            {variant === "banktransfer" || variant === "afspraak" ? "Bekijk je bestelling" : "Bekijk je bestelling en status"}
          </ButtonLink>
          {(variant === "banktransfer" || variant === "afspraak") && (
            <Text style={{ ...text, fontSize: 13 }}>Liever direct online betalen? Dat kan via dezelfde pagina.</Text>
          )}
        </>
      ) : null}

      <Text style={text}>Vragen over je bestelling? Bel, app of mail ons gerust.</Text>
    </OrderLayout>
  );
};

export const template = {
  component: OrderConfirmation,
  subject,
  displayName: "Orderbevestiging klant",
  previewData: {
    variant: "paid",
    orderNumber: "EW-261209-abc123",
    customerName: "Jan Jansen",
    lines: [{ title: "Talaria Sting MX5", detail: "1× € 4.499,00 · met kenteken", total: "€ 4.648,99" }],
    total: "€ 4.648,99",
    methodLabel: "iDEAL | Wero",
    statusUrl: "https://ewaves.nl/betaling/EW-261209-abc123?t=00000000-0000-0000-0000-000000000000",
    company: { name: "EWaves", email: "info@ewaves.nl", phone: "+31 6 13793079", whatsapp: "31613793079", address: "Cruquiusweg 114A-04, 2103 LT Heemstede" },
  },
} satisfies TemplateEntry;
