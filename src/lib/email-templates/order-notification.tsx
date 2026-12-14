import { Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { ButtonLink, OrderLayout, OrderSummary, box, label, text, type OrderMailData } from "./order-shared";

const STATE: Record<string, string> = {
  paid: "Betaald",
  authorized: "Geautoriseerd: nog innen (capture)",
  banktransfer: "Wacht op overboeking",
  afspraak: "Betaling bij afspraak",
  failed: "Betaling niet gelukt, bel de klant",
};

function subject(data: Record<string, any>) {
  if (data["variant"] === "failed") return `Afgebroken bestelling ${data["orderNumber"] ?? ""}: bel ${data["customerName"] ?? "de klant"} (${data["total"] ?? ""})`;
  return `Nieuwe bestelling ${data["orderNumber"] ?? ""}: ${STATE[String(data["variant"])] ?? "nieuw"} (${data["total"] ?? ""})`;
}

const OrderNotification = (data: OrderMailData) => {
  const variant = data.variant ?? "paid";
  return (
    <OrderLayout preview={subject(data)} title={`Nieuwe bestelling: ${STATE[variant] ?? "nieuw"}`} company={data.company}>
      {variant === "authorized" && (
        <Text style={text}>
          <strong>Let op:</strong> deze betaling is goedgekeurd maar nog niet geïnd. Inn het bedrag in het admin-dashboard voordat de autorisatie verloopt.
        </Text>
      )}
      {variant === "failed" && (
        <Text style={text}>
          <strong>Opvolgen:</strong> {data.customerName} wilde bestellen, maar de betaling is niet afgerond ({data.failReason ?? "onbekende reden"}). Er is niets betaald. Bel of app vandaag nog: vaak lukt het alsnog met een overboeking, aanbetaling of afspraak. De klant heeft een mail met deze alternatieven gekregen.
          {data.customerPhone ? <><br /><br />Bellen: <a href={`tel:${data.customerPhone.replace(/\s/g, "")}`}>{data.customerPhone}</a>{data.customerWhatsapp ? <> · <a href={`https://wa.me/${data.customerWhatsapp}`}>WhatsApp</a></> : null}</> : null}
        </Text>
      )}
      {data.reservationRemaining && (
        <Text style={text}><strong>Reservering met aanbetaling.</strong> Restbedrag bij ophalen/levering: <strong>{data.reservationRemaining}</strong>. Zet de motor apart en bel de klant voor een afspraak.</Text>
      )}
      {data.paymentNote ? <Text style={{ ...text, color: "#b42318" }}><strong>Betaalnotitie:</strong> {data.paymentNote}</Text> : null}
      <Section style={box}>
        <Text style={label}>Klant</Text>
        <Text style={{ ...text, margin: 0 }}>
          {data.customerName}<br />
          {data.customerEmail}<br />
          {data.customerPhone}<br />
          {data.customerAddress}
          {data.notes ? <><br /><br /><strong>Opmerking:</strong> {data.notes}</> : null}
        </Text>
      </Section>
      <OrderSummary data={data} />
      {data.adminUrl ? <ButtonLink href={data.adminUrl}>Open in admin</ButtonLink> : null}
    </OrderLayout>
  );
};

export const template = {
  component: OrderNotification,
  subject,
  displayName: "Ordernotificatie winkel",
  previewData: {
    variant: "authorized",
    orderNumber: "EW-261209-abc123",
    customerName: "Jan Jansen",
    customerEmail: "jan@example.com",
    customerPhone: "+31612345678",
    customerAddress: "Dorpsstraat 1, 1234 AB Haarlem, Nederland",
    lines: [{ title: "Talaria Sting MX5", detail: "1× € 4.499,00", total: "€ 4.499,00" }],
    total: "€ 4.499,00",
    methodLabel: "Klarna",
    adminUrl: "https://ewaves.nl/admin/bestellingen",
  },
} satisfies TemplateEntry;
