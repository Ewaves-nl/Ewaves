import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const CartItemSchema = z.object({
  slug: z.string().max(200),
  name: z.string().max(300),
  qty: z.number().int().min(1).max(50),
  price: z.number().min(0),
});

const Schema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(3).max(40),
  email: z.string().trim().email().max(320).optional().or(z.literal("")),
  preferred_time: z.string().trim().max(200).optional().or(z.literal("")),
  note: z.string().trim().max(2000).optional().or(z.literal("")),
  items: z.array(CartItemSchema).max(50).optional(),
  total: z.number().min(0).optional(),
  source: z.string().max(80).optional(),
  // Honeypot: hidden from people, filled in by spam bots.
  website: z.string().max(200).optional(),
});

export const requestCallback = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Schema.parse(data))
  .handler(async ({ data }) => {
    // A bot filled the hidden field: answer as if it worked, store and send nothing.
    if (data.website) return { ok: true as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { overLimit, currentIp, LIMITS } = await import("./rate-limit.server");
    if (await overLimit(supabaseAdmin, "callback", currentIp(), LIMITS.callback.max, LIMITS.callback.window)) {
      throw new Error("Te veel verzoeken in korte tijd. Probeer het later opnieuw of bel ons.");
    }

    const lines: string[] = [];
    lines.push("📞 Terugbelverzoek vanuit checkout/winkelwagen");
    if (data.preferred_time) lines.push(`Voorkeur belmoment: ${data.preferred_time}`);
    if (data.source) lines.push(`Bron: ${data.source}`);
    if (data.items && data.items.length) {
      lines.push("");
      lines.push("Interesse in:");
      for (const it of data.items) {
        lines.push(`- ${it.qty}× ${it.name} (€${it.price.toFixed(2)})`);
      }
      if (typeof data.total === "number") lines.push(`Totaal: €${data.total.toFixed(2)}`);
    }
    if (data.note) {
      lines.push("");
      lines.push("Opmerking klant:");
      lines.push(data.note);
    }

    const email = (data.email && data.email.trim()) || "geen-email@terugbelverzoek.ewaves.nl";

    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name,
      email,
      phone: data.phone,
      topic: "Terugbelverzoek",
      message: lines.join("\n"),
    });
    if (error) throw new Error("Kon terugbelverzoek niet opslaan.");
    const { sendLeadMail } = await import("./lead-mail.server");
    await sendLeadMail(supabaseAdmin, { name: data.name, email: data.email, phone: data.phone, topic: "Terugbelverzoek", message: lines.join("\n") });

    return { ok: true as const };
  });
