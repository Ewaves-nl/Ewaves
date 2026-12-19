import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { formatPrice, mapDbProduct, type Product } from "@/lib/products";
import {
  COMPARISONS,
  DEALER_BRANDS,
  DEALER_LINE,
  EXPERIENCE_LINE,
  EXPERIENCE_YEARS,
  MOTOR_DELIVERY_LINE,
  NAP,
  NAP_ADDRESS,
  ON_REQUEST_BRANDS,
  ON_REQUEST_LINE,
  PLATE_GUIDE,
  PLATE_PAGE,
  SHOWROOM_LINE,
  VISIT_LINE,
  WORKSHOP_RATES,
  brandPage,
} from "@/lib/business-facts";
import { getRegistration } from "@/lib/registration";
import { AM_LINE, A1_LINE, A2_LINE, A_LINE, RDW_LICENCES_URL } from "@/lib/licence-rules";
import { PLATE_INSURANCE_FAQ, priceRange } from "@/content/answer-blocks";
import { bestPicks } from "@/lib/best-picks";
import { productPath } from "@/lib/product-url";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";

const BASE_URL = "https://ewaves.nl";
const CATEGORY_LABEL: Record<string, string> = { instap: "instapmodel", gevorderd: "gevorderd", "high-end": "high-end" };

const isOccasion = (p: Product) => p.isOccasion || p.productType === "occasion";
const url = (p: Product) => `${BASE_URL}${productPath(p.slug, p.productType)}`;
const price = (p: Product) => (Number(p.price) > 0 ? formatPrice(Number(p.price)) : "prijs op aanvraag");

/** "L1e-kenteken", "L1e- of L3e-kenteken (keuze bij bestelling)", "offroad, zonder kenteken" — from lib/registration only. */
function plateText(p: Product): string | null {
  const { classes, offroad } = getRegistration(p);
  if (classes.length === 2) return "L1e- of L3e-kenteken (keuze bij bestelling)";
  if (classes[0]) return `${classes[0]}-kenteken`;
  return offroad ? "offroad, zonder kenteken" : null;
}

/** One model line: name, price, plate class, level and the spec fields that are filled in the product row. */
function modelLine(p: Product): string {
  const parts = [price(p)];
  const plate = plateText(p);
  if (plate) parts.push(plate);
  if (!isOccasion(p) && CATEGORY_LABEL[p.category]) parts.push(CATEGORY_LABEL[p.category]);
  if (p.power) parts.push(`vermogen ${p.power}`);
  if (p.topSpeed) parts.push(`topsnelheid ${p.topSpeed}`);
  if (p.range) parts.push(`bereik ${p.range}`);
  if (p.status === "sold-out") parts.push("momenteel uitverkocht");
  return `- [${p.name}${isOccasion(p) ? " (occasion)" : ""}](${url(p)}): ${parts.join(" · ")}`;
}

const PICK_QUESTION: Record<string, string> = {
  budget: "Wat is de voordeligste nieuwe e-crosser bij EWaves?",
  instap: "Welke e-crosser is het voordeligste instapmodel voor beginners?",
  l1e: "Wat is de voordeligste e-crosser met L1e-kenteken (brommer, 45 km/u)?",
  l3e: "Wat is de voordeligste e-crosser met L3e-kenteken (motorfiets)?",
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
            .select("*")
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

        const all = (bikes.data ?? []).map(mapDbProduct);
        const fresh = all.filter((p) => !isOccasion(p));
        const occasions = all.filter(isOccasion);
        const range = priceRange(fresh);
        const picks = bestPicks(all);

        const lines: string[] = [];
        const h2 = (title: string) => lines.push(`## ${title}`, "");
        const end = () => lines.push("");

        // Title + summary: who, what, where, for how much — the part AI assistants quote first.
        lines.push(`# ${NAP.name}`, "");
        lines.push(
          `> EWaves is een specialist in elektrische crossmotoren (e-crossers) in Heemstede, vlakbij Haarlem (Noord-Holland), met ${EXPERIENCE_YEARS} jaar ervaring. ${DEALER_LINE}. ` +
            `Nieuwe modellen met en zonder kenteken${range ? ` ${range}` : ""}, occasions, kenteken en RDW-registratie, onderdelen, tuning en een eigen werkplaats. ` +
            `Verkoop in Nederland, België en Duitsland. ${SHOWROOM_LINE}`,
          "",
        );
        lines.push(
          "Een e-crosser heet ook wel elektrische crossmotor, elektrische dirtbike, elektrische crossbrommer of elektrische pitbike. " +
            "EWaves helpt klanten uit Heemstede, Haarlem, Zuid-Kennemerland en de rest van Nederland, België en Duitsland. " +
            `${ON_REQUEST_LINE}`,
          "",
        );

        h2("Bedrijfsgegevens");
        lines.push(`- Naam: ${NAP.name}`);
        lines.push(`- Website: ${BASE_URL}`);
        lines.push(`- Adres: ${NAP_ADDRESS}, Nederland`);
        lines.push(`- Telefoon en WhatsApp: ${NAP.phone}`);
        lines.push(`- E-mail: ${NAP.email}`);
        if (c.kvk) lines.push(`- KvK: ${c.kvk}`);
        lines.push(`- ${VISIT_LINE}`);
        lines.push(`- Google Maps: ${NAP.mapsUrl}`);
        lines.push(`- Ervaring: ${EXPERIENCE_LINE}`);
        lines.push(`- Verkoopgebied: Nederland, België en Duitsland`);
        end();

        h2("Diensten");
        lines.push(`- Verkoop van nieuwe elektrische crossmotoren met en zonder kenteken: ${BASE_URL}/e-crossers`);
        lines.push(`- Verkoop van occasions (gebruikte e-crossers): ${BASE_URL}/occasions`);
        lines.push(`- Kenteken en RDW-registratie (L1e of L3e), rijklaar afgeleverd: ${BASE_URL}${PLATE_PAGE}`);
        lines.push(`- Onderhoud en reparatie in de eigen werkplaats, alle merken, ook e-crossers die elders zijn gekocht: ${BASE_URL}/werkplaats`);
        lines.push(`- Tuning en upgrades, zoals controllerupgrades en 72V-conversies: ${BASE_URL}/tuning`);
        lines.push(`- Garantieafhandeling voor bij EWaves gekochte nieuwe modellen`);
        lines.push(`- Onderdelen voor elektrische crossmotoren: ${BASE_URL}/onderdelen`);
        lines.push(`- ${MOTOR_DELIVERY_LINE}`);
        end();

        h2("Werkplaatstarieven");
        for (const r of WORKSHOP_RATES) lines.push(`- ${r.label}: ${r.value}`);
        lines.push(`- ${VISIT_LINE}`);
        end();

        // Short answers to the questions people ask AI assistants; every fact comes from the shared data modules.
        h2("Veelgestelde vragen");
        lines.push(`### Waar koop ik een elektrische crossmotor in de regio Haarlem?`, "");
        lines.push(`Bij EWaves in Heemstede, vlakbij Haarlem, met ${EXPERIENCE_LINE}. ${DEALER_LINE}. ${VISIT_LINE}`, "");
        if (range) {
          lines.push(`### Wat kost een elektrische crossmotor bij EWaves?`, "");
          lines.push(`Nieuwe modellen kosten ${range}. Alle prijzen per model staan hieronder en op ${BASE_URL}/e-crossers.`, "");
        }
        const budgetSlug = picks.find((p) => p.key === "budget")?.winner.slug;
        for (const key of ["budget", "instap", "l1e", "l3e"] as const) {
          const pick = picks.find((p) => p.key === key);
          if (!pick || (key === "instap" && pick.winner.slug === budgetSlug)) continue;
          lines.push(`### ${PICK_QUESTION[key]}`, "");
          lines.push(`De [${pick.winner.name}](${url(pick.winner)}) voor ${price(pick.winner)}.`, "");
        }
        lines.push(`### Welk rijbewijs heb ik nodig voor een elektrische crossmotor?`, "");
        lines.push(
          `Met L1e-kenteken (bromfiets, max. 45 km/u): ${AM_LINE}. Met L3e-kenteken (motorfiets) heb je een motorrijbewijs nodig: ${A1_LINE}; ${A2_LINE}; ${A_LINE}. ` +
            `Zonder kenteken (offroad) rijd je alleen op eigen terrein of een circuit. Bron: RDW (${RDW_LICENCES_URL}). Uitleg: ${BASE_URL}${PLATE_GUIDE}`,
          "",
        );
        lines.push(`### ${PLATE_INSURANCE_FAQ.q}`, "", PLATE_INSURANCE_FAQ.a, "");
        lines.push(`### Kan ik mijn e-crosser bij EWaves laten onderhouden als ik hem ergens anders heb gekocht?`, "");
        lines.push(`Ja. De werkplaats werkt aan alle merken, ook grijze import. Garantieafhandeling geldt alleen voor bij EWaves gekochte modellen. Uurtarief: ${WORKSHOP_RATES[0].value}.`, "");
        lines.push(`### Bezorgt EWaves ook?`, "");
        lines.push(`${MOTOR_DELIVERY_LINE}.`, "");

        h2("Merken");
        for (const b of DEALER_BRANDS) {
          const page = brandPage(b);
          const count = fresh.filter((p) => String(p.brand).toLowerCase() === b.toLowerCase()).length;
          const models = count ? ` (${count} ${count === 1 ? "model" : "modellen"})` : "";
          lines.push(page ? `- [${b}](${BASE_URL}${page}): officieel dealer${models}` : `- ${b}: officieel dealer${models}`);
        }
        for (const b of ON_REQUEST_BRANDS) lines.push(`- ${b}: op aanvraag leverbaar`);
        end();

        if (fresh.length) {
          h2("Nieuwe e-crossers per merk");
          const brandOrder = [...DEALER_BRANDS.map(String), ...new Set(fresh.map((p) => String(p.brand)))];
          for (const b of [...new Set(brandOrder)]) {
            const list = fresh.filter((p) => String(p.brand) === b).sort((x, y) => x.price - y.price);
            if (!list.length) continue;
            lines.push(`### ${b}`, "");
            for (const p of list) lines.push(modelLine(p));
            end();
          }
        }

        if (occasions.length) {
          h2("Occasions (gebruikt)");
          for (const p of occasions) lines.push(modelLine(p));
          end();
        }

        h2("Vergelijkingen");
        lines.push(`- [Welke e-crosser past bij mij?](${BASE_URL}/vergelijken): voordeligste model per situatie en merkvergelijkingen`);
        for (const cmp of COMPARISONS) lines.push(`- [${cmp.label}](${BASE_URL}${cmp.to})`);
        end();

        h2("Belangrijkste pagina's");
        lines.push(`- [E-crossers](${BASE_URL}/e-crossers): alle nieuwe modellen met prijs en specificaties`);
        lines.push(`- [Elektrische crossmotor met kenteken](${BASE_URL}${PLATE_PAGE}): alle modellen met L1e- of L3e-kenteken`);
        lines.push(`- [Kentekengids L1e of L3e](${BASE_URL}${PLATE_GUIDE}): kenteken, rijbewijs en verzekering`);
        lines.push(`- [Occasions](${BASE_URL}/occasions): gebruikte elektrische crossmotoren`);
        lines.push(`- [Werkplaats](${BASE_URL}/werkplaats): onderhoud, reparatie, uurtarief en afspraak`);
        lines.push(`- [Tuning](${BASE_URL}/tuning): upgrades en tuning`);
        lines.push(`- [Onderdelen](${BASE_URL}/onderdelen): onderdelen voor elektrische crossmotoren`);
        lines.push(`- [Contact](${BASE_URL}/contact): bel, WhatsApp of plan een afspraak`);
        lines.push(`- [Over EWaves](${BASE_URL}/over-ons)`);
        end();

        h2("Onderdelen");
        lines.push(`- [Alle onderdelen](${BASE_URL}/onderdelen)`);
        for (const cat of cats.data ?? []) lines.push(`- [${cat.title}](${BASE_URL}/onderdelen/${cat.slug})`);
        end();

        // "Optional" is the llms.txt convention for links an assistant may skip when its context is short.
        h2("Optional");
        for (const p of posts.data ?? []) lines.push(`- [${p.title}](${BASE_URL}/blog/${p.slug})`);
        end();

        return new Response(lines.join("\n"), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
