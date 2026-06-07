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

  const isBot = /bot|crawl|spider|slurp|bingpreview|preview|lighthouse|headless/.test(u);
  return { device, browser, os, isBot };
}

function detectSource(referrer: string | null | undefined, utm_source?: string | null, utm_medium?: string | null): string {
  if (utm_medium === "cpc" || utm_medium === "paid") return "Betaald verkeer";
  if (utm_source) {
    const s = utm_source.toLowerCase();
    if (/facebook|instagram|tiktok|twitter|x\.com|linkedin|pinterest|youtube/.test(s)) return "Social Media";
    if (/google|bing|duck|yahoo/.test(s)) return "Zoekmachines";
  }
  if (!referrer) return "Direct verkeer";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (/google\.|bing\.|duckduckgo\.|yahoo\.|ecosia\./.test(host)) return "Zoekmachines";
    if (/facebook\.|instagram\.|t\.co|twitter\.|x\.com|tiktok\.|linkedin\.|pinterest\.|youtube\.|reddit\./.test(host)) return "Social Media";
    if (host === "ewaves.lovable.app" || host.endsWith(".ewaves.lovable.app")) return "Direct verkeer";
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
            request.headers.get("cf-ipcountry") ||
            request.headers.get("x-vercel-ip-country") ||
            request.headers.get("x-country") ||
            null;

          const { device, browser, os, isBot } = parseUA(ua);
          const source = detectSource(data.referrer, data.utm_source, data.utm_medium);

          if (isBot) return new Response("ok");

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
            is_bot: false,
          });

          return new Response("ok", {
            headers: { "cache-control": "no-store" },
          });
        } catch {
          return new Response("ok");
        }
      },
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "POST, OPTIONS",
            "access-control-allow-headers": "content-type",
          },
        }),
    },
  },
});
