import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BASE_URL = "https://ewaves.nl";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  images?: string[];
}

const xmlEscape = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const absImages = (list: unknown[]) => Array.from(new Set(list.filter((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u)))).slice(0, 10);

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/e-crossers", changefreq: "weekly", priority: "0.9" },
          { path: "/talaria", changefreq: "weekly", priority: "0.9" },
          { path: "/sur-ron", changefreq: "weekly", priority: "0.9" },
          { path: "/79bike", changefreq: "weekly", priority: "0.9" },
          { path: "/e-ride-pro", changefreq: "weekly", priority: "0.9" },
          { path: "/altis", changefreq: "weekly", priority: "0.9" },
          { path: "/apexx", changefreq: "weekly", priority: "0.9" },
          { path: "/elektrische-crossmotor-met-kenteken", changefreq: "weekly", priority: "0.9" },
          { path: "/vergelijken", changefreq: "weekly", priority: "0.8" },
          { path: "/vergelijken/talaria-vs-sur-ron", changefreq: "monthly", priority: "0.7" },
          { path: "/vergelijken/talaria-vs-79bike", changefreq: "monthly", priority: "0.7" },
          { path: "/vergelijken/talaria-vs-e-ride-pro", changefreq: "monthly", priority: "0.7" },
          { path: "/vergelijken/sur-ron-vs-79bike", changefreq: "monthly", priority: "0.7" },
          { path: "/vergelijken/sur-ron-vs-e-ride-pro", changefreq: "monthly", priority: "0.7" },
          { path: "/vergelijken/79bike-vs-e-ride-pro", changefreq: "monthly", priority: "0.7" },
          { path: "/occasions", changefreq: "weekly", priority: "0.8" },
          { path: "/onderdelen", changefreq: "weekly", priority: "0.7" },
          { path: "/tuning", changefreq: "weekly", priority: "0.7" },
          { path: "/werkplaats", changefreq: "monthly", priority: "0.6" },
          { path: "/service", changefreq: "monthly", priority: "0.6" },
          { path: "/over-ons", changefreq: "monthly", priority: "0.5" },
          { path: "/blog", changefreq: "weekly", priority: "0.7" },
          { path: "/contact", changefreq: "monthly", priority: "0.6" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
        ];

        try {
          const { data: products } = await supabaseAdmin
            .from("products")
            .select("slug, updated_at, product_type, image_url, gallery")
            .eq("is_visible", true);
          for (const p of products ?? []) {
            if (!p.slug) continue;
            const isBike = p.product_type === "e-crosser" || p.product_type === "occasion";
            entries.push({
              path: isBike ? `/e-crossers/${p.slug}` : `/onderdeel/${p.slug}`,
              images: absImages([p.image_url, ...(Array.isArray(p.gallery) ? p.gallery : [])]),
              lastmod: p.updated_at ? new Date(p.updated_at).toISOString().slice(0, 10) : undefined,
              changefreq: "weekly",
              priority: "0.8",
            });
          }
        } catch {}

        try {
          const { data: posts } = await supabaseAdmin
            .from("blog_posts")
            .select("slug, updated_at, cover_image")
            .eq("is_published", true);
          for (const p of posts ?? []) {
            if (p.slug) entries.push({
              images: absImages([p.cover_image]),
              path: `/blog/${p.slug}`,
              lastmod: p.updated_at ? new Date(p.updated_at).toISOString().slice(0, 10) : undefined,
              changefreq: "monthly",
              priority: "0.6",
            });
          }
        } catch {}

        try {
          const { data: cats } = await supabaseAdmin
            .from("part_categories")
            .select("slug")
            .eq("is_active", true);
          for (const c of cats ?? []) {
            if (c.slug) entries.push({
              path: `/onderdelen/${c.slug}`,
              changefreq: "weekly",
              priority: "0.6",
            });
          }
        } catch {}


        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            ...(e.images ?? []).map((u) => `    <image:image><image:loc>${xmlEscape(u)}</image:loc></image:image>`),
            `  </url>`,
          ].filter(Boolean).join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
