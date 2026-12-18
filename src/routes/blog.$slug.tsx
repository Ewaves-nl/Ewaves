import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { truncateWords, blogTitle } from "@/lib/seo-text";
import { sanitizeBlogHtml } from "@/lib/blog-html";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { SectionHead, MoreLink } from "@/components/site/EcSection";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, FULL_WIDTHS, SIZES } from "@/lib/images";
import { supabase } from "@/integrations/supabase/client";
import { BLOG_EXTRA_SCHEMA } from "@/lib/blog-schemas";
import { BLOG_SLUG_REDIRECTS, blogModels } from "@/lib/product-url";
import { fetchDbProducts, formatPrice } from "@/lib/products";
import { blogPicks } from "@/lib/blog-picks";
import { ECrosserModelCard } from "@/components/site/ECrosserModelCard";
import { blogExtra } from "@/content/blog-extras";
import { plateGroups } from "@/lib/plate-landing";
import { PLATE_FEE } from "@/lib/cart";
import { DetailFaq } from "@/components/site/ProductDetailKit";

const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const BRAND_ROUTES: Record<string, { label: string; to: string; blurb: string }> = {
  "altis": { label: "Bekijk alle Altis modellen", to: "/altis", blurb: "Altis Sigma en Altis Omega met L3e-kenteken, uit voorraad of op bestelling, met originele Altis-onderdelen en service via onze eigen werkplaats." },
  "apexx": { label: "Bekijk de Apexx Maverick", to: "/apexx", blurb: "Lichte offroad e-crosser met 7,5 kW piek en Samsung 72V-accu, met service via onze eigen werkplaats." },
  "sur-ron": { label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron", blurb: "Hyper Bee en Ultra Bee HP 2025 uit voorraad of op bestelling; Light Bee X en Storm Bee op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "talaria": { label: "Bekijk alle Talaria modellen", to: "/talaria", blurb: "Sting MX5 en Komodo uit voorraad of op bestelling; XXX en X3 op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "79bike": { label: "Bekijk alle 79Bike modellen", to: "/79bike", blurb: "Falcon Pro, Falcon GT en Lynx in onze webshop; de standaard Falcon op aanvraag. Met garantie en service via onze eigen werkplaats." },
  "e-ride-pro": { label: "Bekijk alle E-Ride Pro modellen", to: "/e-ride-pro", blurb: "2.0 SE, 3.0, 4.0, SR en Mini R, uit voorraad of op bestelling, met L1e- of L3e-kenteken en service via onze eigen werkplaats." },
};

function detectBrand(slug: string): keyof typeof BRAND_ROUTES | null {
  const s = slug.toLowerCase();
  for (const key of Object.keys(BRAND_ROUTES)) if (s.includes(key)) return key as keyof typeof BRAND_ROUTES;
  return null;
}

export const Route = createFileRoute("/blog/$slug")({
  beforeLoad: ({ params }) => {
    const target = BLOG_SLUG_REDIRECTS[params.slug];
    if (target) throw redirect({ to: "/blog/$slug", params: { slug: target }, statusCode: 301 });
  },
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

    // Webshop models this article is about: product buttons after the intro and at the end.
    const bikes = await fetchDbProducts("e-crosser").catch(() => []);
    const models = blogModels(params.slug, data.title, bikes.map((b) => ({ slug: b.slug, name: b.name })));
    // General articles (no brand or model of their own) end with bikes that fit the question.
    const picks = !brand && models.length === 0 ? blogPicks(params.slug, data.title, bikes) : null;

    // Reviewable additions from src/content/blog-extras.ts (snippet, extra sections, visible FAQ), with live prices.
    const { l1e, l3e } = plateGroups(bikes);
    const lite = (list: typeof bikes) => list.map((b) => ({ slug: b.slug, name: b.name }));
    const extra = blogExtra(params.slug, {
      price: (slug) => { const b = bikes.find((x) => x.slug === slug); return b && b.price > 0 ? formatPrice(b.price) : null; },
      l1e: lite(l1e),
      l3e: lite(l3e),
      plateFee: new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(PLATE_FEE),
    });

    return { post: data, related, brand, models, picks, extra };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const p = loaderData.post;
    const SITE_URL = "https://ewaves.nl";
    const url = `${SITE_URL}/blog/${params.slug}`;
    const extra = loaderData.extra;
    const desc = truncateWords(extra?.seoDescription || p.seo_description || p.excerpt || p.title, 158);
    const plainBody = plain(`${p.content ?? ""} ${extra?.html ?? ""} ${(extra?.faqs ?? []).map((f) => `${f.q} ${f.a}`).join(" ")}`);
    // The article counts as modified when its text in the database or its additions in code changed, whichever is later.
    const rowModified = new Date(p.updated_at ?? p.published_at ?? p.created_at);
    const copyModified = extra?.modified ? new Date(`${extra.modified}T12:00:00Z`) : null;
    const modified = (copyModified && copyModified > rowModified ? copyModified : rowModified).toISOString();
    const wordCount = plainBody ? plainBody.split(" ").filter(Boolean).length : 0;
    return {
      meta: [
        { title: blogTitle(p.title, extra?.seoTitle || p.seo_title) },
        { name: "description", content: desc },
        { property: "og:title", content: p.title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(p.cover_image ? [{ property: "og:image", content: storageImg(p.cover_image, 1200) }, { name: "twitter:image", content: storageImg(p.cover_image, 1200) }] : []),
        { property: "article:publisher", content: SITE_URL },
        ...(p.published_at ? [{ property: "article:published_time", content: new Date(p.published_at).toISOString() }] : []),
        { property: "article:modified_time", content: modified },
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
                dateModified: modified,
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
                  { "@type": "ListItem", position: 2, name: p.category === "nieuws" ? "Nieuws" : "Blog & nieuws", item: `${SITE_URL}/${p.category === "nieuws" ? "nieuws" : "blog"}` },
                  { "@type": "ListItem", position: 3, name: p.title, item: url },
                ],
              },
              ...(BLOG_EXTRA_SCHEMA[params.slug] ?? []),
              // FAQPage only for the questions the page shows (rendered below the article from the same list).
              ...(extra?.faqs.length ? [{ "@type": "FAQPage", mainEntity: extra.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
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
      title="Artikel niet gevonden"
      accent="niet gevonden"
      text="Artikel niet gevonden."
      actions={<Link to="/blog" className="ec-action"><span>Naar de blog</span></Link>}
    />
  ),
  errorComponent: () => (
    <EcMessagePage
      eyebrow="Blog"
      title="Er ging iets mis"
      accent="mis"
      alert
      text="Er ging iets mis."
      actions={<Link to="/blog" className="ec-action"><span>Naar de blog</span></Link>}
    />
  ),
});

function BlogPost() {
  const { post, related, brand, models, picks, extra } = Route.useLoaderData();
  const brandCta = brand ? BRAND_ROUTES[brand] : null;
  const html = sanitizeBlogHtml(post.content);
  const extraHtml = extra?.html ? sanitizeBlogHtml(extra.html) : "";
  // Split after the first paragraph so the model buttons sit right below the intro.
  const cut = models.length ? html.indexOf("</p>") : -1;
  const intro = cut >= 0 ? html.slice(0, cut + 4) : html;
  const rest = cut >= 0 ? html.slice(cut + 4) : "";
  const modelLinks = (
    <div className="ec-help-actions blog-model-links">
      {models.map((m) => (
        <Link key={m.slug} to="/e-crossers/$slug" params={{ slug: m.slug }} className="ec-action">
          <span>Bekijk de {m.name}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          className="is-article"
          breadcrumbs={[{ label: "Home", to: "/" }, post.category === "nieuws" ? { label: "Nieuws", to: "/nieuws" } : { label: "Blog & nieuws", to: "/blog" }, { label: post.title }]}
          eyebrow={`${post.category === "nieuws" ? "Nieuws" : "Blog"}${post.published_at ? `, ${new Date(post.published_at).toLocaleDateString("nl-NL", { year: "numeric", month: "long", day: "numeric" })}` : ""}`}
          title={post.title}
        />
        <div className="ec-container">
          <article className="ec-article">
            {post.cover_image && (
              <SignedImg src={post.cover_image} widths={FULL_WIDTHS} sizes={SIZES.article} width={1600} height={900} priority alt={post.title} className="ec-article-cover" />
            )}
            {post.excerpt && <p className="ec-article-lead">{post.excerpt}</p>}
            <div className="blog-content prose whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: intro }} />
            {models.length > 0 && modelLinks}
            {rest && <div className="blog-content prose whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: rest }} />}
            {extraHtml && <div className="blog-content prose blog-extra" dangerouslySetInnerHTML={{ __html: extraHtml }} />}
            {extra && extra.faqs.length > 0 && (
              <section className="blog-faq" aria-labelledby="blog-faq-heading">
                <div className="blog-content prose"><h2 id="blog-faq-heading">Veelgestelde vragen</h2></div>
                <DetailFaq faqs={extra.faqs} />
              </section>
            )}

            {brandCta && (
              <aside className="ec-help blog-cta">
                <div><h2>{brandCta.label}</h2><p>{brandCta.blurb}</p></div>
                <div className="ec-help-actions">
                  {models.map((m) => (
                    <Link key={m.slug} to="/e-crossers/$slug" params={{ slug: m.slug }} className="ec-action">
                      <span>Bekijk de {m.name}</span>
                    </Link>
                  ))}
                  <Link to={brandCta.to} className="ec-action"><span>{brandCta.label}</span></Link>
                </div>
              </aside>
            )}
          </article>
        </div>

        {picks && picks.picks.length > 0 && (
          <section className="ec-section" aria-labelledby="picks-heading">
            <div className="ec-container">
              <SectionHead id="picks-heading" title={picks.heading} action={<MoreLink href="/e-crossers">Alle e-crossers</MoreLink>} />
              <div className="ec-model-grid">
                {picks.picks.map((p) => <ECrosserModelCard key={p.slug} product={p} />)}
              </div>
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="ec-section mt-16" aria-labelledby="related-heading">
            <div className="ec-container">
              <SectionHead id="related-heading" title="Lees ook" action={<MoreLink href="/blog">Alle artikelen</MoreLink>} />
              <ul className="ec-model-grid">
                {related.map((r: { slug: string; title: string; excerpt: string | null; cover_image: string | null }) => (
                  <li key={r.slug} className="flex">
                    <Link to="/blog/$slug" params={{ slug: r.slug }} className="ec-model-card is-link w-full">
                      <div className="ec-model-image ec-card-cover">
                        {r.cover_image && (
                          <SignedImg src={r.cover_image} sizes={SIZES.modelCard} width={800} height={450} alt={r.title} />
                        )}
                      </div>
                      <div className="ec-model-content">
                        <h3 className="text-[18px] leading-snug">{r.title}</h3>
                        {r.excerpt && <p className="ec-model-description">{r.excerpt}</p>}
                        <div className="ec-card-meta"><span>Artikel</span><span className="ec-card-cta">Lees</span></div>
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
