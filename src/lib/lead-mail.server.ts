import { loadCompany } from "./order-mail.server";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];
type Lead = { name: string; email?: string | null; phone?: string | null; topic?: string | null; message: string };

const FROM = "EWaves <noreply@info.ewaves.nl>";
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

/**
 * Tells the shop about a new contact message or call-back request. The message is
 * already stored in contact_messages, so a failed mail never fails the form. Plain
 * text only, always to the shop's own address. Never throws.
 */
export async function sendLeadMail(admin: Admin, lead: Lead): Promise<boolean> {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("[lead-mail] RESEND_API_KEY is not set");
      return false;
    }
    const company = await loadCompany(admin);
    const text = [
      `Naam: ${lead.name}`,
      `E-mail: ${lead.email || "niet opgegeven"}`,
      `Telefoon: ${lead.phone || "niet opgegeven"}`,
      `Onderwerp: ${lead.topic || "Contactformulier"}`,
      "",
      lead.message,
    ].join("\n");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || FROM,
        to: [company.email],
        ...(lead.email ? { reply_to: lead.email } : {}),
        subject: oneLine(`${lead.topic || "Nieuw bericht"} van ${lead.name}`).slice(0, 150),
        text,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("[lead-mail] Resend rejected", res.status);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[lead-mail] send failed", e instanceof Error ? e.message : "unknown");
    return false;
  }
}
