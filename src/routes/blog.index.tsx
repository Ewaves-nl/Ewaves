import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { Placeholder } from "@/components/site/Placeholder";
import { SignedImg } from "@/components/SignedImg";
import { SIZES } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone, Search as SearchIcon, X } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";
import { BLOG_TOPICS, postMatchesQuery, postMatchesTopic, type BlogTopicId } from "@/lib/blog-topics";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const { data } = await supabase
      .from("blog_posts")
      .select("slug,title,excerpt,cover_image,published_at,updated_at,category")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(100);
    return { postList: data ?? [] };
  },
  head: ({ loaderData }) => {
    const url = "https://ewaves.nl/blog";
    const TITLE = "Blog & nieuws over elektrische crossmotoren | EWaves";
    const DESC = "Antwoord op je vragen over e-crossers: kenteken en rijbewijs, kopen, onderhoud en accu, reviews van Sur-Ron, Talaria, E-Ride Pro en meer. Plus nieuws uit Heemstede.";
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
              name: "EWaves Blog & nieuws",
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
              name: "Artikelen op EWaves Blog & nieuws",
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
  { slug: "altis-sigma", title: "Altis Sigma: e-crosser review (98V, 23 kW)", excerpt: "Een model dat op het eerste gezicht kleiner oogt dan hij daadwerkelijk is.", cover_image: null },
  { slug: "surron-kopen-nederland", title: "Surron kopen in Nederland: zo werkt het", excerpt: "Waar veel mensen denken dat het lastig of niet toegestaan is, zien wij juist dat de vraag is gegroeid.", cover_image: null },
];

function Blog() {
  const { postList } = Route.useLoaderData();
  const content = useSiteContent();
  const [posts, setPosts] = useState<any[] | null>(postList.length ? postList : null);
  const [topic, setTopic] = useState<BlogTopicId | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("slug,title,excerpt,cover_image,published_at,category")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => setPosts(data ?? []));
  }, []);

  const all = posts && posts.length > 0 ? posts : posts === null ? [] : fallbackPosts;
  const topics = useMemo(() => BLOG_TOPICS.filter((t) => all.some((p: any) => postMatchesTopic(p, t.id))), [all]);
  const list = useMemo(() => all.filter((p: any) => (!topic || postMatchesTopic(p, topic)) && postMatchesQuery(p, query)), [all, topic, query]);
  const hasFilters = !!topic || !!query.trim();
  const phone = content.company.phone;

  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blog & nieuws" }]}
          eyebrow="Blog & nieuws"
          title="Vragen over e-crossers? Hier staat het antwoord"
          intro="Kenteken en rijbewijs, wat je kwijt bent, onderhoud en accu, eerlijke reviews van de modellen die wij verkopen, en het laatste nieuws uit onze showroom in Heemstede. Staat je vraag er niet bij, stuur ons dan gewoon een bericht."
        />

        <div className="ec-filter-bar">
          <div className="ec-container ec-filter-inner">
            <div className="ec-chip-row" role="group" aria-label="Filter op onderwerp">
              <TopicChip active={!topic} onClick={() => setTopic(null)}>Alles</TopicChip>
              {topics.map((t) => <TopicChip key={t.id} active={topic === t.id} onClick={() => setTopic(topic === t.id ? null : t.id)}>{t.label}</TopicChip>)}
            </div>
            <p className="ec-result-count" aria-live="polite"><strong>{list.length}</strong> artikelen</p>
          </div>
        </div>

        <section className="ec-container">
          <div className="ec-tools">
            <div className="ec-search-row">
              <div className="ec-search"><SearchIcon aria-hidden="true" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek je vraag, bijv. kenteken of accu" aria-label="Zoek in blog en nieuws" type="search" /></div>
              {hasFilters && <Button variant="ghost" className="ec-reset" onClick={() => { setTopic(null); setQuery(""); }}><X aria-hidden="true" />Wis zoekopdracht</Button>}
            </div>
          </div>

          {list.length === 0 && posts !== null && (
            <div className="ec-empty"><p>{hasFilters ? "Daar hebben we nog geen artikel over. Stel je vraag hieronder, dan helpen we je direct." : "Nog geen artikelen."}</p></div>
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
                    <SignedImg src={p.cover_image} sizes={SIZES.modelCard} width={800} height={500} alt={p.title} />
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
                    <span>{p.category === "nieuws" ? "Nieuws" : "Blog"}</span>
                    <span className="ec-card-cta">Lees meer</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <section className="ec-help">
            <div><h2>Staat je vraag er niet bij?</h2><p>Stuur ons een berichtje of bel even. We weten veel van deze motoren en helpen je graag verder, ook als je nog niets wilt kopen.</p></div>
            <div className="ec-help-actions">
              <Button asChild className="ec-action"><a href={`https://wa.me/${content.company.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><span><MessageCircle aria-hidden="true" />Stel je vraag via WhatsApp</span></a></Button>
              <Button asChild variant="outline" className="ec-action ec-outline"><a href={`tel:${phone.replace(/\s/g, "")}`}><span><Phone aria-hidden="true" />Bel {phone}</span></a></Button>
              <Link to="/nieuws" className="ec-compare">Alleen het nieuws bekijken</Link>
            </div>
          </section>
        </section>
      </div>
    </Layout>
  );
}

function TopicChip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick: () => void }) {
  return <Button variant="outline" className={`ec-chip${active ? " is-active" : ""}`} aria-pressed={!!active} onClick={onClick}><span>{children}</span></Button>;
}
