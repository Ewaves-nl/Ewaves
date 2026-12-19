import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Schema = z.object({
  visitor_id: z.string().min(8).max(64),
  session_id: z.string().min(8).max(64),
  path: z.string().min(1).max(500),
  referrer: z.string().max(1000).optional().nullable(),
  utm_source: z.string().max(100).optional().nullable(),
  utm_medium: z.string().max(100).optional().nullable(),
  utm_campaign: z.string().max(100).optional().nullable(),
  screen_w: z.number().int().min(0).max(20000).optional(),
});

// Comprehensive bot/crawler/AI/monitor pattern.
const BOT_RE = /bot|crawl|spider|slurp|bingpreview|lighthouse|headless|googlebot|bingbot|ahrefs|semrush|gptbot|claudebot|ccbot|petalbot|yandex|baidu|duckduckbot|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|applebot|chatgpt|perplexity|amazonbot|bytespider|cohere|anthropic|mj12bot|dotbot|seznambot|datadog|pingdom|uptimerobot|statuscake|newrelic|gtmetrix|pagespeed|monitor|scanner|curl|wget|python-requests|axios|node-fetch|java\/|go-http-client|okhttp/i;

function classify(ua: string): { quality: "human" | "suspicious" | "bot"; reason: string | null } {
  if (!ua) return { quality: "suspicious", reason: "no-ua" };
  if (BOT_RE.test(ua)) return { quality: "bot", reason: "known-crawler-ua" };
  // very short / generic UAs
  if (ua.length < 30) return { quality: "suspicious", reason: "short-ua" };
  // Missing typical browser markers
  if (!/Mozilla|Opera|AppleWebKit|Gecko|Chrome|Safari|Firefox|Edge/i.test(ua)) {
    return { quality: "suspicious", reason: "non-browser-ua" };
  }
  return { quality: "human", reason: null };
}

function parseUA(ua: string) {
  const u = ua.toLowerCase();
  let device = "desktop";
  if (/ipad|tablet/.test(u)) device = "tablet";
  else if (/mobi|android|iphone|ipod/.test(u)) device = "mobile";

  let browser = "Onbekend";
  if (/edg\//.test(u)) browser = "Edge";
  else if (/chrome\//.test(u) && !/edg\//.test(u)) browser = "Chrome";
  else if (/safari\//.test(u) && !/chrome\//.test(u)) browser = "Safari";
  else if (/firefox\//.test(u)) browser = "Firefox";
  else if (/opr\/|opera/.test(u)) browser = "Opera";

  let os = "Onbekend";
  if (/windows/.test(u)) os = "Windows";
  else if (/mac os x|macintosh/.test(u)) os = "macOS";
  else if (/android/.test(u)) os = "Android";
  else if (/iphone|ipad|ipod/.test(u)) os = "iOS";
  else if (/linux/.test(u)) os = "Linux";

  return { device, browser, os };
}

function detectSource(referrer: string | null | undefined, utm_source?: string | null, utm_medium?: string | null): string {
  if (utm_medium === "cpc" || utm_medium === "paid" || utm_medium === "ppc") return "Betaald verkeer";
  if (utm_medium === "email" || utm_medium === "newsletter") return "Nieuwsbrief";
  if (utm_source) {
    const s = utm_source.toLowerCase();
    if (/facebook|fb|instagram|ig|tiktok|twitter|x\.com|linkedin|pinterest|youtube|yt|reddit|snapchat/.test(s)) return "Social Media";
    if (/google|bing|duck|yahoo|ecosia|brave/.test(s)) return "Zoekmachines";
    if (/mail|newsletter|email/.test(s)) return "Nieuwsbrief";
  }
  if (!referrer) return "Direct verkeer";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (/google\.|bing\.|duckduckgo\.|yahoo\.|ecosia\.|brave\.|qwant\.|startpage\./.test(host)) return "Zoekmachines";
    if (/facebook\.|fb\.|instagram\.|t\.co|twitter\.|x\.com|tiktok\.|linkedin\.|pinterest\.|youtube\.|youtu\.be|reddit\.|snapchat\.|whatsapp\.|telegram\./.test(host)) return "Social Media";
    if (/mail\.|outlook\.|gmail\.|yahoo\.com\/mail/.test(host)) return "Nieuwsbrief";
    // Same-domain referrer = internal navigation, treat as direct
    if (host === "ewaves.nl" || host.endsWith(".ewaves.nl") || host === "ewaves.lovable.app" || host.endsWith(".lovable.app")) return "Direct verkeer";
    return "Verwijzende sites";
  } catch {
    return "Direct verkeer";
  }
}

export const Route = createFileRoute("/api/public/track")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const data = Schema.parse(body);

          const ua = request.headers.get("user-agent") ?? "";
          const country =
            request.headers.get("x-vercel-ip-country") ||
            null;

          const { device, browser, os } = parseUA(ua);
          const { quality, reason } = classify(ua);
          const source = detectSource(data.referrer, data.utm_source, data.utm_medium);

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { overLimit, clientIp, LIMITS } = await import("@/lib/rate-limit.server");
          // Flooding the statistics from one IP is silently ignored.
          if (await overLimit(supabaseAdmin, "track", clientIp(request.headers), LIMITS.track.max, LIMITS.track.window)) {
            return new Response("ok", { headers: { "cache-control": "no-store" } });
          }
          await supabaseAdmin.from("page_views").insert({
            visitor_id: data.visitor_id,
            session_id: data.session_id,
            path: data.path.slice(0, 500),
            referrer: data.referrer ?? null,
            source,
            utm_source: data.utm_source ?? null,
            utm_medium: data.utm_medium ?? null,
            utm_campaign: data.utm_campaign ?? null,
            country: country && country !== "XX" ? country : null,
            device,
            browser,
            os,
            user_agent: ua.slice(0, 500),
            is_bot: quality === "bot",
            quality,
            quality_reason: reason,
          });

          return new Response("ok", {
            headers: { "cache-control": "no-store" },
          });
        } catch {
          return new Response("ok");
        }
      },
      OPTIONS: async () => new Response(null, { status: 204 }),
    },
  },
});
