import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { ArrowUpRight } from "lucide-react";
import { Placeholder } from "@/components/site/Placeholder";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, storageSrcSet } from "@/lib/images";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const { data } = await supabase
      .from("blog_posts")
      .select("slug,title,excerpt,cover_image,published_at,updated_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(50);
    return { postList: data ?? [] };
  },
  head: ({ loaderData }) => {
    const url = "https://ewaves.nl/blog";
    const TITLE = "Blog EWaves — reviews & tests elektrische crossmotoren";
    const DESC = "Eerlijke tests, reviews en updates over Sur-Ron, Talaria, E-Ride Pro, 79Bike en Altis. Praktijkervaring van het EWaves-team.";
    const posts = loaderData?.postList ?? [];
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Blog",
              "@id": `${url}#blog`,
              name: "EWaves Blog",
              url,
              description: DESC,
              publisher: { "@id": "https://ewaves.nl/#organization" },
              ...(posts.length > 0 ? {
                blogPost: posts.slice(0, 20).map((p: any) => ({
                  "@type": "BlogPosting",
                  headline: p.title,
                  url: `https://ewaves.nl/blog/${p.slug}`,
                  ...(p.published_at ? { datePublished: new Date(p.published_at).toISOString() } : {}),
                  ...(p.updated_at ? { dateModified: new Date(p.updated_at).toISOString() } : {}),
                })),
              } : {}),
            },
            ...(posts.length > 0 ? [{
              "@type": "ItemList",
              name: "Artikelen op EWaves Blog",
              numberOfItems: posts.length,
              itemListElement: posts.map((p: any, i: number) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `https://ewaves.nl/blog/${p.slug}`,
                name: p.title,
              })),
            }] : []),
          ],
        }),
      }],
    };
  },
  component: Blog,
});


const fallbackPosts = [
  { slug: "surron-ultra-bee", title: "Onze ervaring met de Sur-Ron Ultra Bee HP 2025", excerpt: "Sinds vandaag hebben wij de nieuwe Sur-Ron Ultra Bee HP 2025 aan ons assortiment toegevoegd.", cover_image: null },
  { slug: "altis-sigma", title: "Altis Sigma — E-crosser review (98V 23kW)", excerpt: "Een model dat op het eerste gezicht kleiner oogt dan hij daadwerkelijk is.", cover_image: null },
  { slug: "surron-kopen-nederland", title: "Surron kopen in Nederland — dit is gewoon mogelijk", excerpt: "Waar veel mensen denken dat het lastig of niet toegestaan is, zien wij juist dat de vraag is gegroeid.", cover_image: null },
];

function Blog() {
  const { postList } = Route.useLoaderData();
  const [posts, setPosts] = useState<any[] | null>(postList.length ? postList : null);

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("slug,title,excerpt,cover_image,published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => setPosts(data ?? []));
  }, []);

  const list = posts && posts.length > 0 ? posts : posts === null ? [] : fallbackPosts;

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blog" }]}
          eyebrow="Blog & nieuws"
          title="Tests, reviews en updates."
          accent="updates"
          intro="Hier delen wij onze ervaringen en de laatste updates uit onze werkplaats."
        />
        <section className="ec-container pt-10">
          {list.length === 0 && posts !== null && (
            <p className="ec-empty">Nog geen artikelen.</p>
          )}
          <div className="ec-model-grid">
            {list.map((p: any) => (
              <Link
                key={p.slug ?? p.title}
                to="/blog/$slug"
                params={{ slug: p.slug ?? "" }}
                className="ec-model-card is-link"
              >
                <div className="ec-model-image ec-card-cover">
                  {p.cover_image ? (
                    <SignedImg src={storageImg(p.cover_image, 800)} srcSet={storageSrcSet(p.cover_image)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width={800} height={500} loading="lazy" decoding="async" alt={p.title} />
                  ) : (
                    <Placeholder aspect="size-full" className="ec-card-photo" label="Artikel" alt={p.title} />
                  )}
                </div>
                <div className="ec-model-content">
                  {p.published_at && (
                    <p className="ec-eyebrow">{new Date(p.published_at).toLocaleDateString("nl-NL", { year: "numeric", month: "long", day: "numeric" })}</p>
                  )}
                  <h2 className="text-[20px] leading-snug">{p.title}</h2>
                  {p.excerpt && <p className="ec-model-description">{p.excerpt}</p>}
                  <div className="ec-card-meta">
                    <span>Artikel</span>
                    <span className="ec-card-cta">Lees meer <ArrowUpRight aria-hidden="true" /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
