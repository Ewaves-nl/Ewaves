import { productPath } from "@/lib/product-url";
import { fixGallery } from "@/lib/photo-fixes";
import { PRODUCT_SEO } from "@/content/product-seo";
import { BLOG_EXTRAS } from "@/content/blog-extras";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  images?: string[];
}

/** Last change of a page: the row's own timestamp, or the date its written copy in code changed when that is newer. */
const lastmod = (rowDate: string | null | undefined, copyDate?: string) => {
  const row = rowDate ? new Date(rowDate).toISOString().slice(0, 10) : undefined;
  if (!copyDate) return row;
  return !row || copyDate > row ? copyDate : row;
};

const absImages = (list: unknown[]) => Array.from(new Set(list.filter((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u)))).slice(0, 10);

/** Every public URL of the site: the single source for sitemap.xml and the IndexNow submission. */
export async function sitemapEntries(): Promise<SitemapEntry[]> {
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
      { path: "/nieuws", changefreq: "weekly", priority: "0.6" },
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
        entries.push({
          path: productPath(p.slug, p.product_type),
          images: absImages(fixGallery([p.image_url, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter((u): u is string => typeof u === "string"))),
          lastmod: lastmod(p.updated_at, PRODUCT_SEO[p.slug]?.modified),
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
          lastmod: lastmod(p.updated_at, BLOG_EXTRAS[p.slug]?.modified),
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
  return entries;
}
