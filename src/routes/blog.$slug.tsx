import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import sanitizeHtml from "sanitize-html";
import { Layout } from "@/components/site/Layout";
import { SignedImg } from "@/components/SignedImg";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", params.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (!data) throw notFound();
    return { post: data };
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
