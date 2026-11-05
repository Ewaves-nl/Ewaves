import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { brands, formatPrice } from "@/lib/products";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";

const BASE_URL = "https://ewaves.nl";
const BRAND_PAGES: Record<string, string> = {
  "Sur-Ron": "/sur-ron",
  Talaria: "/talaria",
  "79Bike": "/79bike",
  "E-Ride Pro": "/e-ride-pro",
  Apexx: "/apexx",
};

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const { supabase } = await import("@/integrations/supabase/client");
        const [settings, bikes, cats, posts] = await Promise.all([
          supabase.rpc("get_public_site_settings"),
          supabase
            .from("products")
            .select("slug,name,brand,price,product_type")
            .eq("is_visible", true)
            .in("product_type", ["e-crosser", "occasion"])
            .order("sort_order"),
          supabase.from("part_categories").select("slug,title").eq("is_active", true).order("sort_order"),
          supabase
            .from("blog_posts")
            .select("slug,title")
            .eq("is_published", true)
            .order("published_at", { ascending: false })
            .limit(30),
        ]);
        const firstError = settings.error || bikes.error || cats.error || posts.error;
        if (firstError) return new Response("Service unavailable", { status: 503 });

        const row = Array.isArray(settings.data) ? settings.data[0] : settings.data;
        const content = (row?.content ?? {}) as Partial<SiteContent>;
        const c = { ...DEFAULT_CONTENT.company, ...(content.company ?? {}) };

        const lines: string[] = [];
        lines.push(`# ${c.name}`, "", `> ${c.tagline}`, "");
        lines.push(`- Adres: ${c.address_line1}, ${c.postal_code} ${c.city}, ${c.country}`);
        lines.push(`- Telefoon: ${c.phone}`);
        lines.push(`- E-mail: ${c.email}`);
        if (c.kvk) lines.push(`- KvK: ${c.kvk}`);
        if (c.hours?.length) lines.push(`- Openingstijden: ${c.hours.map((h) => `${h.day} ${h.time}`).join("; ")}`);
        lines.push(`- Website: ${BASE_URL}`, "");

        lines.push("## Merken", "");
        for (const b of brands) {
          const page = BRAND_PAGES[b.name];
          lines.push(page ? `- [${b.name}](${BASE_URL}${page}): ${b.tagline}` : `- ${b.name}: ${b.tagline} (${BASE_URL}/e-crossers?brand=${encodeURIComponent(b.name)})`);
        }
        lines.push("");

        const all = bikes.data ?? [];
        const section = (title: string, list: typeof all) => {
          if (!list.length) return;
          lines.push(`## ${title}`, "");
          for (const p of list) {
            const price = Number(p.price) > 0 ? formatPrice(Number(p.price)) : "prijs op aanvraag";
            lines.push(`- [${p.name}](${BASE_URL}/e-crossers/${p.slug}): ${price}`);
          }
          lines.push("");
        };
        section("E-crossers", all.filter((p) => p.product_type === "e-crosser"));
        section("Occasions", all.filter((p) => p.product_type === "occasion"));

        lines.push("## Onderdelen", "", `- [Alle onderdelen](${BASE_URL}/onderdelen)`);
        for (const cat of cats.data ?? []) lines.push(`- [${cat.title}](${BASE_URL}/onderdelen/${cat.slug})`);
        lines.push(`- [Tuning](${BASE_URL}/tuning)`, "");

        lines.push("## Blog", "");
        for (const p of posts.data ?? []) lines.push(`- [${p.title}](${BASE_URL}/blog/${p.slug})`);
        lines.push("");

        return new Response(lines.join("\n"), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
