import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { formatPrice } from "@/lib/products";
import { DEALER_BRANDS, DEALER_LINE, NAP, NAP_ADDRESS, ON_REQUEST_BRANDS, ON_REQUEST_LINE, SHOWROOM_LINE, VISIT_LINE, PLATE_GUIDE, PLATE_PAGE, WORKSHOP_RATES, MOTOR_DELIVERY_LINE, brandPage } from "@/lib/business-facts";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";

const BASE_URL = "https://ewaves.nl";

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
        lines.push(`# ${NAP.name}`, "", `> ${DEALER_LINE}. ${ON_REQUEST_LINE} ${SHOWROOM_LINE}`, "");
        lines.push(
          `EWaves is een e-crosser specialist in Heemstede (Zuid-Kennemerland, vlakbij Haarlem). Wij verkopen elektrische crossmotoren met en zonder kenteken, regelen kenteken en RDW-registratie, en doen onderhoud en reparatie in onze eigen werkplaats. Ook verkopen we onderdelen en tuning. Verkoopgebied: Nederland, België en Duitsland; bezorging van motoren in overleg (kosten op aanvraag).`,
          "",
        );
        lines.push("## Bedrijfsgegevens", "");
        lines.push(`- Naam: ${NAP.name}`);
        lines.push(`- Website: ${BASE_URL}`);
        lines.push(`- Adres: ${NAP_ADDRESS}, Nederland`);
        lines.push(`- Telefoon: ${NAP.phone}`);
        lines.push(`- E-mail: ${NAP.email}`);
        if (c.kvk) lines.push(`- KvK: ${c.kvk}`);
        lines.push(`- Bezoek: ${VISIT_LINE}`);
        lines.push(`- Google Maps: ${NAP.mapsUrl}`);
        lines.push(`- Verkoopgebied: Nederland, België en Duitsland`, "");

        lines.push("## Diensten", "");
        lines.push(`- Verkoop van nieuwe elektrische crossmotoren (e-crossers) met en zonder kenteken: ${BASE_URL}/e-crossers`);
        lines.push(`- Verkoop van occasions (gebruikte e-crossers): ${BASE_URL}/occasions`);
        lines.push(`- Kenteken en RDW-registratie (L1e of L3e): ${BASE_URL}${PLATE_PAGE}`);
        lines.push(`- Onderhoud en reparatie in de eigen werkplaats, ook voor e-crossers die elders zijn gekocht: ${BASE_URL}/werkplaats`);
        lines.push(`- Tuning en upgrades, zoals controllerupgrades en 72V-conversies: ${BASE_URL}/tuning`);
        lines.push(`- Garantieafhandeling voor bij EWaves gekochte nieuwe modellen`);
        lines.push(`- Onderdelen voor elektrische crossmotoren: ${BASE_URL}/onderdelen`);
        lines.push(`- ${MOTOR_DELIVERY_LINE}`, "");

        lines.push("## Werkplaatstarieven", "");
        for (const r of WORKSHOP_RATES) lines.push(`- ${r.label}: ${r.value}`);
        lines.push(`- Afspraak: ${VISIT_LINE}`, "");

        lines.push("## Belangrijkste pagina's", "");
        lines.push(`- [E-crossers](${BASE_URL}/e-crossers): alle nieuwe modellen`);
        lines.push(`- [Occasions](${BASE_URL}/occasions): gebruikte elektrische crossmotoren`);
        lines.push(`- [Onderdelen](${BASE_URL}/onderdelen): onderdelen voor elektrische crossmotoren`);
        lines.push(`- [Tuning](${BASE_URL}/tuning): upgrades en tuning`);
        lines.push(`- [Werkplaats](${BASE_URL}/werkplaats): onderhoud en reparatie, uurtarief en afspraak`);
        lines.push(`- [Vergelijken](${BASE_URL}/vergelijken): merken en modellen naast elkaar`);
        lines.push(`- [Elektrische crossmotor met kenteken](${BASE_URL}${PLATE_PAGE}): alle modellen met L1e- of L3e-kenteken`);
        lines.push(`- [Kentekengids L1e of L3e](${BASE_URL}${PLATE_GUIDE}): uitleg over kenteken en rijbewijs`);
        lines.push(`- [Contact](${BASE_URL}/contact): bel, WhatsApp of plan een afspraak`);
        lines.push(`- [Over EWaves](${BASE_URL}/over-ons)`, "");

        lines.push("## Merken", "");
        for (const b of DEALER_BRANDS) {
          const page = brandPage(b);
          lines.push(page ? `- [${b}](${BASE_URL}${page}): officieel dealer` : `- ${b}: officieel dealer (${BASE_URL}/e-crossers?brand=${encodeURIComponent(b)})`);
        }
        for (const b of ON_REQUEST_BRANDS) lines.push(`- ${b}: op aanvraag leverbaar`);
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
