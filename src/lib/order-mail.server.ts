import * as React from "react";
import { render } from "@react-email/render";
import { TEMPLATES } from "./email-templates/registry";
import type { OrderMailData } from "./email-templates/order-shared";
import { DEFAULT_CONTENT } from "./site-content";
import { NAP_ADDRESS, SITE_URL, GOOGLE_REVIEW_URL } from "./business-facts";
import { methodLabel } from "./payment-methods";

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

// Must match the sender configured for this project's email domain.
const SENDER_DOMAIN = "info.ewaves.nl";
const FROM = `EWaves <noreply@${SENDER_DOMAIN}>`;

export type OrderMailKind = "paid" | "authorized" | "manual" | "failed";

const FAIL_REASONS: Record<string, string> = { failed: "betaling mislukt of afgewezen", expired: "betaling verlopen (niet afgerond)", canceled: "betaling geannuleerd door de klant" };

const eur = (n: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n);

function newToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function loadCompany(admin: Admin) {
  const { data } = await admin.from("site_settings").select("content").eq("id", 1).maybeSingle();
  const stored = ((data as { content?: { company?: Record<string, unknown> } } | null)?.content?.company ?? {}) as Partial<typeof DEFAULT_CONTENT.company>;
  return { ...DEFAULT_CONTENT.company, ...stored };
}

/** Renders a registered template and sends it through Resend. Returns false when nothing was sent. */
async function enqueue(admin: Admin, templateName: string, to: string, data: OrderMailData, idempotencyKey: string, orderId: string, kind: string): Promise<boolean> {
  const template = TEMPLATES[templateName];
  if (!template) return false;
  const db = admin as unknown as { from: (t: string) => any; rpc: (fn: string, args: unknown) => any };
  const recipient = to.trim().toLowerCase();
  const messageId = crypto.randomUUID();
  const log = (status: string, error_message?: string) =>
    db.from("email_send_log").insert({ message_id: messageId, template_name: templateName, recipient_email: recipient, status, metadata: { order_id: orderId, order_mail_kind: kind }, ...(error_message ? { error_message } : {}) });

  const { data: suppressed, error: supErr } = await db.from("suppressed_emails").select("id").eq("email", recipient).maybeSingle();
  if (supErr) { console.error("[order-mail] suppression check failed", supErr.message); return false; }
  if (suppressed) { await log("suppressed"); return true; }

  let token: string | null = null;
  const { data: existing, error: tokErr } = await db.from("email_unsubscribe_tokens").select("token, used_at").eq("email", recipient).maybeSingle();
  if (tokErr) { console.error("[order-mail] token lookup failed", tokErr.message); return false; }
  if (existing?.used_at) { await log("suppressed", "Unsubscribe token already used"); return true; }
  if (existing) token = existing.token;
  else {
    await db.from("email_unsubscribe_tokens").upsert({ token: newToken(), email: recipient }, { onConflict: "email", ignoreDuplicates: true });
    const { data: stored } = await db.from("email_unsubscribe_tokens").select("token").eq("email", recipient).maybeSingle();
    token = stored?.token ?? null;
  }
  if (!token) { await log("failed", "Failed to create unsubscribe token"); return false; }

  const element = React.createElement(template.component, data);
  const html = await render(element);
  const text = await render(element, { plainText: true });
  const subject = typeof template.subject === "function" ? template.subject(data as Record<string, any>) : template.subject;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[order-mail] RESEND_API_KEY is not set");
    await log("failed", "RESEND_API_KEY missing");
    return false;
  }

  const unsubscribeUrl = `${SITE_URL}/email/unsubscribe?token=${encodeURIComponent(token)}`;
  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || FROM,
        to: [recipient],
        ...(data.company?.email ? { reply_to: data.company.email } : {}),
        subject,
        html,
        text,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
    });
  } catch (e) {
    console.error("[order-mail] send threw", e);
    await log("failed", "Network error while sending");
    return false;
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("[order-mail] Resend rejected", res.status, body.slice(0, 300));
    await log("failed", `Resend ${res.status}: ${body.slice(0, 200)}`);
    return false;
  }
  await log("sent");
  return true;
}

/**
 * Sends the customer confirmation and the shop notification for an order, each at
 * most once per order and kind: the order_emails row is the claim, and it is
 * released again when queueing fails so a later call can retry. Never throws.
 */
export async function sendOrderMails(admin: Admin, orderId: string, kind: OrderMailKind, failReason?: string): Promise<void> {
  try {
    const { data: row } = await admin.from("orders").select("*").eq("id", orderId).maybeSingle();
    if (!row) return;
    const o = row as unknown as {
      id: string; order_number: string; access_token: string; customer_name: string; customer_email: string; customer_phone: string;
      billing_address: string; billing_postal_code: string; billing_city: string; billing_country: string;
      payment_method: string; items: unknown; subtotal: number; total: number; notes: string | null;
      discount_code: string | null; discount_amount: number; payment_note: string | null; created_at: string;
    };
    if (kind === "failed") {
      // The customer already paid another order (e.g. started again from scratch): no follow-up needed.
      const since = new Date(new Date(o.created_at).getTime() - 2 * 86400000).toISOString();
      const { data: other } = await (admin as unknown as { from: (t: string) => any }).from("orders").select("id")
        .ilike("customer_email", o.customer_email).neq("id", o.id).gte("created_at", since)
        .or("paid_at.not.is.null,status.in.(authorized,paid,processing,shipped)").limit(1);
      if (Array.isArray(other) && other.length) return;
    }
    const company = await loadCompany(admin);
    const items = (Array.isArray(o.items) ? o.items : []) as Array<{ name?: string; brand?: string; qty?: number; quantity?: number; price?: number; options?: { withPlate?: boolean; colorLabel?: string; reservation?: boolean; full_price?: number; remaining?: number } | null }>;
    const reserved = items.filter((it) => it.options?.reservation);
    const variant = kind === "manual" ? (o.payment_method === "afspraak" ? "afspraak" : "banktransfer") : kind;
    const waDigits = (o.customer_phone ?? "").replace(/\D/g, "").replace(/^0(?=6)/, "31").replace(/^00/, "");
    const base: OrderMailData = {
      variant,
      orderNumber: o.order_number,
      customerName: o.customer_name,
      lines: items.map((it) => {
        const qty = Number(it.qty ?? it.quantity ?? 1);
        const price = Number(it.price ?? 0);
        return {
          title: `${it.brand ? `${it.brand} ` : ""}${it.name ?? "Product"}`,
          detail: it.options?.reservation
            ? `Aanbetaling · motorprijs ${eur(Number(it.options.full_price ?? 0))}${it.options.withPlate ? " incl. kenteken" : ""} · restbedrag ${eur(Number(it.options.remaining ?? 0))} bij ophalen`
            : `${qty}× ${eur(price)}${it.options?.withPlate ? " · met kenteken" : ""}${it.options?.colorLabel ? ` · ${it.options.colorLabel}` : ""}`,
          total: eur(price * qty),
        };
      }),
      subtotal: eur(Number(o.subtotal)),
      ...(Number(o.discount_amount) > 0
        ? { discountAmount: eur(Number(o.discount_amount)), discountLabel: o.discount_code ? `Korting (${o.discount_code})` : "Korting" }
        : {}),
      total: eur(Number(o.total)),
      methodLabel: methodLabel(o.payment_method),
      ...(reserved.length ? { reservationRemaining: eur(reserved.reduce((s, it) => s + Number(it.options?.remaining ?? 0), 0)) } : {}),
      payLater: ["klarna", "in3", "riverty"].includes(o.payment_method),
      statusUrl: `${SITE_URL}/betaling/${encodeURIComponent(o.order_number)}?t=${encodeURIComponent(o.access_token)}`,
      bank: { ...(company.iban ? { iban: company.iban } : {}), ...(company.iban_name ? { name: company.iban_name } : {}) },
      company: { name: company.name, email: company.email, phone: company.phone, whatsapp: company.whatsapp, address: NAP_ADDRESS },
    };

    const jobs: Array<{ claim: string; template: string; to: string; data: OrderMailData }> = [
      { claim: `customer_${kind}`, template: "order-confirmation", to: o.customer_email, data: base },
      {
        claim: `shop_${kind}`,
        template: "order-notification",
        to: company.email,
        data: {
          ...base,
          customerEmail: o.customer_email,
          customerPhone: o.customer_phone,
          customerAddress: `${o.billing_address}, ${o.billing_postal_code} ${o.billing_city}, ${o.billing_country}`,
          adminUrl: `${SITE_URL}/admin/bestellingen`,
          ...(o.notes ? { notes: o.notes } : {}),
          ...(o.payment_note ? { paymentNote: o.payment_note } : {}),
          ...(kind === "failed" ? { failReason: FAIL_REASONS[failReason ?? ""] ?? "betaling niet afgerond", customerWhatsapp: waDigits } : {}),
        },
      },
    ];

    const claims = admin as unknown as { from: (t: string) => any };
    for (const job of jobs) {
      if (!job.to) continue;
      const { error: claimErr } = await claims.from("order_emails").insert({ order_id: o.id, kind: job.claim });
      if (claimErr) {
        if (claimErr.code !== "23505") console.error("[order-mail] claim failed", claimErr.message);
        continue; // already sent (or claim unavailable): never send twice
      }
      let queued = false;
      try {
        queued = await enqueue(admin, job.template, job.to, job.data, `order-${o.id}-${job.claim}`, o.id, job.claim);
      } catch (e) {
        console.error("[order-mail] render/enqueue threw", e);
      }
      if (!queued) await claims.from("order_emails").delete().eq("order_id", o.id).eq("kind", job.claim);
    }
  } catch (e) {
    console.error("[order-mail] unexpected", e);
  }
}

/**
 * Asks the customer for a Google review, at most once per order (claim "review_request").
 * Returns a Dutch message for the admin.
 */
export async function sendReviewRequest(admin: Admin, orderId: string): Promise<{ ok: boolean; message: string }> {
  const { data: row } = await admin.from("orders").select("*").eq("id", orderId).maybeSingle();
  const o = row as unknown as { id: string; customer_name: string; customer_email: string; items: unknown } | null;
  if (!o?.customer_email) return { ok: false, message: "Bestelling of e-mailadres niet gevonden." };
  const claims = admin as unknown as { from: (t: string) => any };
  const { error: claimErr } = await claims.from("order_emails").insert({ order_id: o.id, kind: "review_request" });
  if (claimErr) return claimErr.code === "23505" ? { ok: false, message: "Voor deze bestelling is al om een review gevraagd." } : { ok: false, message: "Reviewverzoek versturen is niet gelukt." };
  const company = await loadCompany(admin);
  const items = (Array.isArray(o.items) ? o.items : []) as Array<{ name?: string; brand?: string; options?: { reservation?: boolean } | null }>;
  const bike = items.find((it) => it?.name);
  const productName = bike?.name?.replace(/^Aanbetaling reservering /, "");
  const data = {
    customerName: o.customer_name, productName, reviewUrl: GOOGLE_REVIEW_URL,
    company: { name: company.name, email: company.email, phone: company.phone, whatsapp: company.whatsapp, address: NAP_ADDRESS },
  } as unknown as OrderMailData;
  const sent = await enqueue(admin, "review-request", o.customer_email, data, `order-${o.id}-review_request`, o.id, "review_request").catch(() => false);
  if (!sent) {
    await claims.from("order_emails").delete().eq("order_id", o.id).eq("kind", "review_request");
    return { ok: false, message: "Reviewverzoek versturen is niet gelukt." };
  }
  return { ok: true, message: "Reviewverzoek verstuurd." };
}
