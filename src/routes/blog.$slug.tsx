import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { blogTitle } from "@/lib/seo-text";
import sanitizeHtml from "sanitize-html";
import { Layout } from "@/components/site/Layout";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, storageSrcSet } from "@/lib/images";
import { supabase } from "@/integrations/supabase/client";
import { BLOG_EXTRA_SCHEMA } from "@/lib/blog-schemas";

const BRAND_ROUTES: Record<string, { label: string; to: string; blurb: string }> = {
  "apexx": { label: "Bekijk de Apexx Maverick", to: "/apexx", blurb: "Lichte offroad e-crosser met 7,5 kW piek en Samsung 72V-accu, met service via onze eigen werkplaats." },
  "sur-ron": { label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron", blurb: "Light Bee X, Storm Bee en Ultra Bee — direct uit voorraad met kenteken, garantie en service via onze eigen werkplaats." },
  "talaria": { label: "Bekijk alle Talaria modellen", to: "/talaria", blurb: "Sting R MX4, XXX en Dragon — scherp koppel en race-DNA, geleverd rijklaar met Nederlandse garantie." },
  "79bike": { label: "Bekijk alle 79Bike modellen", to: "/79bike", blurb: "Falcon Pro en Falcon M — premium afwerking, top-vering en de scherpste prijs-kwaliteit in het segment." },
  "e-ride-pro": { label: "Bekijk alle E-Ride Pro modellen", to: "/e-ride-pro", blurb: "2.0 SE, 3.0, 4.0, SR en Mini R — leverbaar met L1e- of L3e-kenteken, met garantie en service via onze eigen werkplaats." },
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
    const plainBody = (p.content ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const wordCount = plainBody ? plainBody.split(" ").filter(Boolean).length : 0;
    return {
      meta: [
        { title: blogTitle(p.title) },
        { name: "description", content: desc },
        { property: "og:title", content: p.title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(p.cover_image ? [{ property: "og:image", content: storageImg(p.cover_image, 1200) }, { name: "twitter:image", content: storageImg(p.cover_image, 1200) }] : []),
        { property: "article:publisher", content: SITE_URL },
        ...(p.published_at ? [{ property: "article:published_time", content: new Date(p.published_at).toISOString() }] : []),
        ...(p.updated_at ? [{ property: "article:modified_time", content: new Date(p.updated_at).toISOString() }] : []),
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
                "@id": `${url}#article`,
                headline: p.title,
                description: desc,
                ...(p.cover_image ? { image: p.cover_image } : {}),
                datePublished: p.published_at ?? p.created_at,
                dateModified: p.updated_at ?? p.published_at ?? p.created_at,
                author: {
                  "@type": "Organization",
                  name: "EWaves",
                  url: SITE_URL,
                },
                publisher: { "@id": "https://ewaves.nl/#organization" },
                mainEntityOfPage: url,
                inLanguage: "nl-NL",
                ...(wordCount > 0 ? { wordCount } : {}),
                ...(plainBody ? { articleBody: plainBody.slice(0, 5000) } : {}),
                articleSection: loaderData.brand ? loaderData.brand : "E-crossers",
                speakable: {
                  "@type": "SpeakableSpecification",
                  cssSelector: ["h1", ".prose"],
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                  { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
                  { "@type": "ListItem", position: 3, name: p.title, item: url },
                ],
              },
              ...(BLOG_EXTRA_SCHEMA[params.slug] ?? []),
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
  const { post, related, brand } = Route.useLoaderData();
  const brandCta = brand ? BRAND_ROUTES[brand] : null;

  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-6 lg:px-10 pt-28 pb-20">
        <nav aria-label="Breadcrumb" className="text-sm text-foreground/60">
          <ol className="flex flex-wrap gap-1">
            <li><Link to="/" className="hover:text-brand">Home</Link><span className="mx-1">/</span></li>
            <li><Link to="/blog" className="hover:text-brand">Blog</Link><span className="mx-1">/</span></li>
            <li className="text-foreground/40 truncate max-w-[60vw]">{post.title}</li>
          </ol>
        </nav>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold mt-6">{post.title}</h1>
        {post.published_at && (
          <p className="mt-3 text-sm text-foreground/50">
            {new Date(post.published_at).toLocaleDateString("nl-NL", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        )}
        {post.cover_image && (
          <SignedImg src={storageImg(post.cover_image, 800)} srcSet={storageSrcSet(post.cover_image)} sizes="(min-width:768px) 768px, 100vw" width={1600} height={900} loading="eager" fetchPriority="high" decoding="async" alt={post.title} className="mt-8 w-full rounded-2xl object-cover aspect-[16/9]" />
        )}
        {post.excerpt && <p className="mt-8 text-lg text-foreground/80 leading-relaxed">{post.excerpt}</p>}
        <div
          className="blog-content prose prose-invert mt-8 max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap"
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

        {brandCta && (
          <aside className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:p-8">
            <p className="text-xs uppercase tracking-widest text-brand">Direct kopen</p>
            <h2 className="font-display text-2xl font-semibold mt-2">{brandCta.label}</h2>
            <p className="mt-3 text-foreground/70">{brandCta.blurb}</p>
            <Link
              to={brandCta.to}
              className="inline-flex mt-5 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-brand-foreground hover:opacity-90"
            >
              {brandCta.label} →
            </Link>
          </aside>
        )}

        {related.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-10">
            <h2 className="font-display text-2xl font-semibold">Lees ook</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r: { slug: string; title: string; excerpt: string | null; cover_image: string | null }) => (
                <li key={r.slug}>
                  <Link to="/blog/$slug" params={{ slug: r.slug }} className="group block rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-brand/40 hover:bg-white/[0.05] transition">
                    {r.cover_image && (
                      <SignedImg src={storageImg(r.cover_image, 800)} srcSet={storageSrcSet(r.cover_image)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width={800} height={450} loading="lazy" decoding="async" alt={r.title} className="w-full aspect-[16/9] rounded-lg object-cover mb-3" />
                    )}
                    <h3 className="font-medium text-foreground group-hover:text-brand line-clamp-2">{r.title}</h3>
                    {r.excerpt && <p className="mt-2 text-sm text-foreground/60 line-clamp-2">{r.excerpt}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </Layout>
  );
}
