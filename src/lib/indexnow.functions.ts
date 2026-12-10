import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { INDEXNOW_ENDPOINT, indexNowPayload } from "./indexnow";

const Schema = z.object({ paths: z.array(z.string().min(1).max(300)).max(50).optional() });
type Result = { ok: boolean; message: string; count: number };

/**
 * Tells Bing, Copilot, ChatGPT search and other IndexNow engines which pages are new or changed.
 * Without paths every URL of the sitemap is sent. Admins only.
 */
export const submitToSearchEngines = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Schema.parse(d ?? {}))
  .handler(async ({ data, context }): Promise<Result> => {
    const ctx = context as unknown as { supabase: { rpc: (fn: string, args: unknown) => PromiseLike<{ data: unknown }> }; userId: string };
    const { data: admin } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
    if (admin !== true) return { ok: false, message: "Alleen admins kunnen pagina's naar zoekmachines sturen.", count: 0 };

    let paths = data.paths ?? [];
    if (!paths.length) {
      const { sitemapEntries } = await import("./sitemap.server");
      paths = (await sitemapEntries()).map((e) => e.path);
    }
    const body = indexNowPayload(paths);
    if (!body.urlList.length) return { ok: false, message: "Er zijn geen pagina's om te versturen.", count: 0 };
    try {
      const res = await fetch(INDEXNOW_ENDPOINT, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
      if (res.status === 200 || res.status === 202) return { ok: true, message: `${body.urlList.length} pagina's naar zoekmachines gestuurd.`, count: body.urlList.length };
      console.error("IndexNow rejected the submission", res.status, (await res.text()).slice(0, 300));
      if (res.status === 403) return { ok: false, message: "De zoekmachines konden de sleutel nog niet vinden op ewaves.nl. Publiceer de site en probeer het opnieuw.", count: 0 };
      if (res.status === 429) return { ok: false, message: "Te veel aanvragen achter elkaar. Probeer het later opnieuw.", count: 0 };
      return { ok: false, message: "De zoekmachines hebben de aanvraag geweigerd. Probeer het later opnieuw.", count: 0 };
    } catch (e) {
      console.error("IndexNow request failed", e);
      return { ok: false, message: "De zoekmachines zijn even niet bereikbaar. Probeer het later opnieuw.", count: 0 };
    }
  });
