import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Schema = z.object({
  code: z.string().trim().min(1).max(60),
  email: z.string().trim().max(320).optional().nullable(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(200),
        qty: z.number().int().min(1).max(50),
        options: z.object({ withPlate: z.boolean().optional() }).passthrough().nullable().optional(),
      }),
    )
    .min(1)
    .max(100),
});

export const validateDiscountCode = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { evaluateDiscount, rateLimited, recordFailedAttempt } = await import("./discount.server");
    const { buildPricedLines } = await import("./pricing.server");
    const { currentIp, rateLimitKey } = await import("./rate-limit.server");
    // Hashed IP from Vercel's own headers; a spoofed cf-connecting-ip no longer resets the limit.
    const key = rateLimitKey("discount", currentIp());
    if (await rateLimited(supabaseAdmin, key)) {
      return { ok: false as const, error: "Te veel pogingen. Probeer het over 10 minuten opnieuw." };
    }
    const priced = await buildPricedLines(supabaseAdmin, data.items);
    const res = await evaluateDiscount(supabaseAdmin, data.code, priced.discountLines, data.email);
    if (!res.ok && res.error === "Deze kortingscode bestaat niet") await recordFailedAttempt(supabaseAdmin, key);
    if (!res.ok) return res;
    return { ...res, subtotal: priced.subtotal, total: Math.max(0, Math.round((priced.subtotal - res.amount) * 100) / 100) };
  });
