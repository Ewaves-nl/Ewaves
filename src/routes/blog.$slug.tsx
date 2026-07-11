import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import sanitizeHtml from "sanitize-html";
import { Layout } from "@/components/site/Layout";
import { SignedImg } from "@/components/SignedImg";
import { supabase } from "@/integrations/supabase/client";

const BRAND_ROUTES: Record<string, { label: string; to: string; blurb: string }> = {
  "sur-ron": { label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron", blurb: "Light Bee X, Storm Bee en Ultra Bee — direct uit voorraad met kenteken, garantie en service via onze eigen werkplaats." },
  "talaria": { label: "Bekijk alle Talaria modellen", to: "/talaria", blurb: "Sting R MX4, XXX en Dragon — scherp koppel en race-DNA, geleverd rijklaar met Nederlandse garantie." },
  "79bike": { label: "Bekijk alle 79Bike modellen", to: "/79bike", blurb: "Falcon Pro en Falcon M — premium afwerking, top-vering en de scherpste prijs-kwaliteit in het segment." },
  "e-ride-pro": { label: "Bekijk alle E-Ride Pro modellen", to: "/e-ride-pro", blurb: "SR, SS en X — high-power e-crossers met bewezen Duitse importkwaliteit." },
};

function detectBrand(slug: string): keyof typeof BRAND_ROUTES | null {
  const s = slug.toLowerCase();
  for (const key of Object.keys(BRAND_ROUTES)) if (s.includes(key)) return key as keyof typeof BRAND_ROUTES;
  return null;
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", params.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (!data) throw notFound();

    // Related posts: prefer same-brand, fallback recent
    const brand = detectBrand(params.slug);
    let related: Array<{ slug: string; title: string; excerpt: string | null; cover_image: string | null }> = [];
    if (brand) {
      const { data: sameBrand } = await supabase
        .from("blog_posts")
        .select("slug,title,excerpt,cover_image")
        .eq("is_published", true)
        .neq("slug", params.slug)
        .ilike("slug", `%${brand}%`)
        .order("published_at", { ascending: false })
        .limit(3);
      related = sameBrand ?? [];
    }
    if (related.length < 3) {
      const { data: recent } = await supabase
        .from("blog_posts")
        .select("slug,title,excerpt,cover_image")
        .eq("is_published", true)
        .neq("slug", params.slug)
        .order("published_at", { ascending: false })
        .limit(6);
      const existing = new Set(related.map((r) => r.slug));
      for (const r of recent ?? []) {
        if (related.length >= 3) break;
        if (!existing.has(r.slug)) related.push(r);
      }
    }

    return { post: data, related, brand };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const p = loaderData.post;
    const SITE_URL = "https://ewaves.nl";
    const url = `${SITE_URL}/blog/${params.slug}`;
    const desc = p.excerpt ?? p.title;
    return {
      meta: [
        { title: `${p.title} — EWaves Blog` },
        { name: "description", content: desc },
        { property: "og:title", content: p.title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(p.cover_image ? [{ property: "og:image", content: p.cover_image }, { name: "twitter:image", content: p.cover_image }] : []),
        { property: "article:publisher", content: SITE_URL },
        ...(p.published_at ? [{ property: "article:published_time", content: new Date(p.published_at).toISOString() }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Article",
                headline: p.title,
                description: desc,
                ...(p.cover_image ? { image: p.cover_image } : {}),
                datePublished: p.published_at ?? p.created_at,
                dateModified: p.updated_at ?? p.published_at ?? p.created_at,
                author: { "@type": "Organization", name: "EWaves" },
                publisher: {
                  "@type": "Organization",
                  name: "EWaves",
                  logo: { "@type": "ImageObject", url: `${SITE_URL}/og-default.jpg` },
                },
                mainEntityOfPage: url,
                inLanguage: "nl-NL",
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
                  { "@type": "ListItem", position: 3, name: p.title, item: url },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: BlogPost,
  notFoundComponent: () => (
    <Layout>
      <div className="py-40 text-center text-foreground/60">Artikel niet gevonden.</div>
    </Layout>
  ),
  errorComponent: () => (
    <Layout>
      <div className="py-40 text-center text-foreground/60">Er ging iets mis.</div>
    </Layout>
  ),
});

function BlogPost() {
  const { post } = Route.useLoaderData();

  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-6 lg:px-10 pt-28 pb-20">
        <Link to="/blog" className="text-sm text-foreground/60 hover:text-brand">← Alle artikelen</Link>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold mt-6">{post.title}</h1>
        {post.published_at && (
          <p className="mt-3 text-sm text-foreground/50">
            {new Date(post.published_at).toLocaleDateString("nl-NL", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        )}
        {post.cover_image && (
          <SignedImg src={post.cover_image} alt={post.title} className="mt-8 w-full rounded-2xl object-cover aspect-[16/9]" />
        )}
        {post.excerpt && <p className="mt-8 text-lg text-foreground/80 leading-relaxed">{post.excerpt}</p>}
        <div
          className="prose prose-invert mt-8 max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content ?? "", {
            allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2"]),
            allowedAttributes: {
              ...sanitizeHtml.defaults.allowedAttributes,
              img: ["src", "alt", "title", "width", "height", "loading"],
              a: ["href", "name", "target", "rel"],
            },
            allowedSchemes: ["http", "https", "mailto"],
          }) }}
        />
      </article>
    </Layout>
  );
}
