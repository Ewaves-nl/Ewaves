import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { truncateWords, blogTitle } from "@/lib/seo-text";
import sanitizeHtml from "sanitize-html";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { SectionHead, MoreLink } from "@/components/site/EcSection";
import { ArrowUpRight } from "lucide-react";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, storageSrcSet } from "@/lib/images";
import { supabase } from "@/integrations/supabase/client";
import { BLOG_EXTRA_SCHEMA } from "@/lib/blog-schemas";

const BRAND_ROUTES: Record<string, { label: string; to: string; blurb: string }> = {
  "altis": { label: "Bekijk alle Altis modellen", to: "/altis", blurb: "Altis Sigma en Altis Omega met L3e-kenteken, uit voorraad of op bestelling, met originele Altis-onderdelen en service via onze eigen werkplaats." },
  "apexx": { label: "Bekijk de Apexx Maverick", to: "/apexx", blurb: "Lichte offroad e-crosser met 7,5 kW piek en Samsung 72V-accu, met service via onze eigen werkplaats." },
  "sur-ron": { label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron", blurb: "Hyper Bee en Ultra Bee HP 2025 uit voorraad of op bestelling; Light Bee X en Storm Bee op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "talaria": { label: "Bekijk alle Talaria modellen", to: "/talaria", blurb: "Sting MX5 en Komodo uit voorraad of op bestelling; XXX en X3 op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "79bike": { label: "Bekijk alle 79Bike modellen", to: "/79bike", blurb: "Falcon Pro, Falcon GT en Lynx in onze webshop; de standaard Falcon op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "e-ride-pro": { label: "Bekijk alle E-Ride Pro modellen", to: "/e-ride-pro", blurb: "2.0 SE, 3.0, 4.0, SR en Mini R — uit voorraad of op bestelling, met L1e- of L3e-kenteken en service via onze eigen werkplaats." },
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
    const desc = truncateWords(p.seo_description || p.excerpt || p.title, 158);
    const plainBody = (p.content ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const wordCount = plainBody ? plainBody.split(" ").filter(Boolean).length : 0;
    return {
      meta: [
        { title: blogTitle(p.title, p.seo_title) },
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
                datePublished: new Date(p.published_at ?? p.created_at).toISOString(),
                dateModified: new Date(p.updated_at ?? p.published_at ?? p.created_at).toISOString(),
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
    <EcMessagePage
      eyebrow="Blog"
      title="Artikel niet gevonden."
      accent="niet gevonden"
      text="Artikel niet gevonden."
      actions={<Link to="/blog" className="ec-action"><span>Naar de blog <ArrowUpRight aria-hidden="true" /></span></Link>}
    />
  ),
  errorComponent: () => (
    <EcMessagePage
      eyebrow="Blog"
      title="Er ging iets mis."
      accent="mis"
      alert
      text="Er ging iets mis."
      actions={<Link to="/blog" className="ec-action"><span>Naar de blog <ArrowUpRight aria-hidden="true" /></span></Link>}
    />
  ),
});

function BlogPost() {
  const { post, related, brand } = Route.useLoaderData();
  const brandCta = brand ? BRAND_ROUTES[brand] : null;

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          className="is-article"
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blog", to: "/blog" }, { label: post.title }]}
          eyebrow={`Blog${post.published_at ? ` · ${new Date(post.published_at).toLocaleDateString("nl-NL", { year: "numeric", month: "long", day: "numeric" })}` : ""}`}
          title={post.title}
        />
        <div className="ec-container">
          <article className="ec-article">
            {post.cover_image && (
              <SignedImg src={storageImg(post.cover_image, 800)} srcSet={storageSrcSet(post.cover_image)} sizes="(min-width:768px) 760px, 100vw" width={1600} height={900} loading="eager" fetchPriority="high" decoding="async" alt={post.title} className="ec-article-cover" />
            )}
            {post.excerpt && <p className="ec-article-lead">{post.excerpt}</p>}
            <div
              className="blog-content prose whitespace-pre-wrap"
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
              <aside className="ec-help blog-cta">
                <div><p className="ec-eyebrow">Direct kopen</p><h2 className="mt-3">{brandCta.label}</h2><p>{brandCta.blurb}</p></div>
                <div className="ec-help-actions">
                  <Link to={brandCta.to} className="ec-action"><span>{brandCta.label} <ArrowUpRight aria-hidden="true" /></span></Link>
                </div>
              </aside>
            )}
          </article>
        </div>

        {related.length > 0 && (
          <section className="ec-section mt-16" aria-labelledby="related-heading">
            <div className="ec-container">
              <SectionHead id="related-heading" eyebrow="Blog" title="Lees ook" accent="ook" action={<MoreLink href="/blog">Alle artikelen</MoreLink>} />
              <ul className="ec-model-grid">
                {related.map((r: { slug: string; title: string; excerpt: string | null; cover_image: string | null }) => (
                  <li key={r.slug} className="flex">
                    <Link to="/blog/$slug" params={{ slug: r.slug }} className="ec-model-card is-link w-full">
                      <div className="ec-model-image ec-card-cover">
                        {r.cover_image && (
                          <SignedImg src={storageImg(r.cover_image, 800)} srcSet={storageSrcSet(r.cover_image)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width={800} height={450} loading="lazy" decoding="async" alt={r.title} />
                        )}
                      </div>
                      <div className="ec-model-content">
                        <h3 className="text-[18px] leading-snug">{r.title}</h3>
                        {r.excerpt && <p className="ec-model-description">{r.excerpt}</p>}
                        <div className="ec-card-meta"><span>Artikel</span><span className="ec-card-cta">Lees <ArrowUpRight aria-hidden="true" /></span></div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
