import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Product type for a slug, also for products that are currently offline, so an old
 * /e-crossers/<part> URL still gets its permanent redirect to /onderdeel/<part>.
 * Returns only the type, never product data.
 */
export const productTypeForSlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }): Promise<{ productType: string | null }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("products").select("product_type").eq("slug", data.slug).maybeSingle();
    return { productType: row?.product_type ?? null };
  });
