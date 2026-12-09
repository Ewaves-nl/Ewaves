import { Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { ButtonLink, OrderLayout, OrderSummary, box, label, text, type OrderMailData } from "./order-shared";

const STATE: Record<string, string> = {
  paid: "Betaald",
  authorized: "Geautoriseerd: nog innen (capture)",
  banktransfer: "Wacht op overboeking",
  afspraak: "Betaling bij afspraak",
};

function subject(data: Record<string, any>) {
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
