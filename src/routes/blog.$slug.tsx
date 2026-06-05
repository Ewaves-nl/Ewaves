import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { Layout } from "@/components/site/Layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog/$slug")({
  ssr: false,
  component: BlogPost,
  notFoundComponent: () => (
    <Layout>
      <div className="py-40 text-center text-foreground/60">Artikel niet gevonden.</div>
    </Layout>
  ),
});

function BlogPost() {
  const { slug } = Route.useParams();
  const [post, setPost] = useState<any | null | undefined>(undefined);

  useEffect(() => {
    supabase.from("blog_posts").select("*").eq("slug", slug).eq("is_published", true).maybeSingle()
      .then(({ data }) => setPost(data));
  }, [slug]);

  if (post === undefined) return <Layout><div className="py-40 text-center text-foreground/60">Laden...</div></Layout>;
  if (!post) return <Layout><div className="py-40 text-center text-foreground/60">Artikel niet gevonden. <Link to="/blog" className="text-brand">Naar blog</Link></div></Layout>;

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
          <img src={post.cover_image} alt={post.title} className="mt-8 w-full rounded-2xl object-cover aspect-[16/9]" />
        )}
        {post.excerpt && <p className="mt-8 text-lg text-foreground/80 leading-relaxed">{post.excerpt}</p>}
        <div
          className="prose prose-invert mt-8 max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content ?? "") }}
        />
      </article>
    </Layout>
  );
}
