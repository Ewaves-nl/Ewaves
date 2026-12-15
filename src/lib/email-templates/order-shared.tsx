import type { CSSProperties, ReactNode } from "react";
import { Body, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text } from "@react-email/components";

export type OrderMailLine = { title: string; detail: string; total: string };
export type OrderMailData = {
  orderNumber?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  notes?: string;
  lines?: OrderMailLine[];
  subtotal?: string;
  discountLabel?: string;
  discountAmount?: string;
  total?: string;
  methodLabel?: string;
  statusUrl?: string;
  adminUrl?: string;
  paymentNote?: string;
  /** Failed payments: why it failed (shop mail), the customer's WhatsApp number, and whether it was a pay-later method. */
  failReason?: string;
  customerWhatsapp?: string;
  payLater?: boolean;
  /** Set when the order reserves a motorcycle with a deposit: the amount still due at pickup. */
  reservationRemaining?: string;
  /** paid | authorized | banktransfer | afspraak | failed */
  variant?: string;
  bank?: { iban?: string; name?: string };
  company?: { name?: string; email?: string; phone?: string; whatsapp?: string; address?: string };
};

const ORANGE = "#ff6400";
const INK = "#141414";

export function OrderLayout({ preview, title, children, company }: { preview: string; title: string; children: ReactNode; company?: OrderMailData["company"] }) {
  const wa = (company?.whatsapp ?? "").replace(/\D/g, "");
  return (
    <Html lang="nl" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Img src="https://ewaves.nl/email-logo.png" width="150" height="54" alt="EWaves.nl" style={{ display: "block", border: 0 }} />
          </Section>
          <Section style={content}>
            <Heading style={h1}>{title}</Heading>
            {children}
          </Section>
          <Hr style={hr} />
          <Section style={footer}>
            <Text style={small}>
              <strong>{company?.name ?? "EWaves"}</strong>
              {company?.address ? <><br />{company.address}</> : null}
              {company?.phone ? <><br />Telefoon: <Link style={link} href={`tel:${company.phone.replace(/\s/g, "")}`}>{company.phone}</Link></> : null}
              {wa ? <><br />WhatsApp: <Link style={link} href={`https://wa.me/${wa}`}>stuur een bericht</Link></> : null}
              {company?.email ? <><br />E-mail: <Link style={link} href={`mailto:${company.email}`}>{company.email}</Link></> : null}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function OrderSummary({ data }: { data: OrderMailData }) {
  return (
    <Section style={box}>
      <Text style={label}>Bestelling {data.orderNumber ?? ""}</Text>
      {(data.lines ?? []).map((l, i) => (
        <table key={i} width="100%" cellPadding={0} cellSpacing={0} style={row}>
          <tbody>
            <tr>
              <td style={{ ...cell, paddingRight: 12 }}>
                <strong>{l.title}</strong>
                <br />
                <span style={muted}>{l.detail}</span>
              </td>
              <td style={{ ...cell, textAlign: "right", whiteSpace: "nowrap", fontWeight: 700 }}>{l.total}</td>
            </tr>
          </tbody>
        </table>
      ))}
      <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginTop: 10 }}>
        <tbody>
          {data.subtotal && data.discountAmount ? (
            <tr><td style={cell}>Subtotaal</td><td style={{ ...cell, textAlign: "right" }}>{data.subtotal}</td></tr>
          ) : null}
          {data.discountAmount ? (
            <tr><td style={cell}>{data.discountLabel ?? "Korting"}</td><td style={{ ...cell, textAlign: "right", color: ORANGE }}>−{data.discountAmount}</td></tr>
          ) : null}
          <tr>
            <td style={{ ...cell, fontWeight: 800 }}>Totaal incl. BTW</td>
            <td style={{ ...cell, textAlign: "right", fontWeight: 800 }}>{data.total ?? ""}</td>
          </tr>
          {data.methodLabel ? (
            <tr><td style={{ ...cell, ...muted }}>Betaalmethode</td><td style={{ ...cell, ...muted, textAlign: "right" }}>{data.methodLabel}</td></tr>
          ) : null}
        </tbody>
      </table>
    </Section>
  );
}

export function ButtonLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Section style={{ margin: "24px 0 8px" }}>
      <Link href={href} style={button}>{children}</Link>
    </Section>
  );
}

export const text: CSSProperties = { fontSize: 15, lineHeight: "24px", color: "#2b2b2b", margin: "0 0 14px" };
export const muted: CSSProperties = { color: "#6b6b6b", fontSize: 13 };
export const link: CSSProperties = { color: ORANGE, textDecoration: "underline" };
export const box: CSSProperties = { border: "1px solid #e4e4e4", borderRadius: 4, padding: "16px 18px", margin: "18px 0" };
export const label: CSSProperties = { fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 800, color: INK, margin: "0 0 10px" };
const main: CSSProperties = { backgroundColor: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif", margin: 0 };
const container: CSSProperties = { maxWidth: 600, margin: "0 auto", padding: "0 0 24px" };
const header: CSSProperties = { backgroundColor: INK, padding: "20px 28px", borderBottom: `3px solid ${ORANGE}` };
const brand: CSSProperties = { color: "#ffffff", fontSize: 22, fontWeight: 900, letterSpacing: "0.06em", margin: 0, fontStyle: "italic" };
const content: CSSProperties = { padding: "28px 28px 8px" };
const h1: CSSProperties = { fontSize: 24, lineHeight: "30px", fontWeight: 800, color: INK, margin: "0 0 16px" };
const hr: CSSProperties = { borderColor: "#e4e4e4", margin: "20px 28px" };
const footer: CSSProperties = { padding: "0 28px" };
const small: CSSProperties = { fontSize: 13, lineHeight: "21px", color: "#555555", margin: 0 };
const row: CSSProperties = { borderBottom: "1px solid #eeeeee" };
const cell: CSSProperties = { fontSize: 14, lineHeight: "21px", color: "#2b2b2b", padding: "8px 0", verticalAlign: "top" };
const button: CSSProperties = { display: "inline-block", backgroundColor: ORANGE, color: "#141414", fontWeight: 800, fontSize: 14, letterSpacing: "0.04em", textTransform: "uppercase", textDecoration: "none", padding: "14px 24px", borderRadius: 3 };
