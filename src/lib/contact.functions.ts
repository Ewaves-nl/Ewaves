import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Schema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  topic: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(1).max(5000),
});

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => Schema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      topic: data.topic || null,
      message: data.message,
    });
    if (error) throw new Error("Kon bericht niet versturen.");
    const { sendLeadMail } = await import("./lead-mail.server");
    await sendLeadMail(supabaseAdmin, { name: data.name, email: data.email, phone: data.phone, topic: data.topic, message: data.message });
    return { ok: true as const };
  });
