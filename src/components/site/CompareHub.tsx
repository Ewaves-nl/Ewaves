import { Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export type CompareFaq = { q: string; a: string };

export type CompareRow = { label: string; left: string; right: string };

export type CompareHubProps = {
  eyebrow: string;
  title: string;
  intro: string;
  leftBrand: string;
  rightBrand: string;
  rows: CompareRow[];
  intro2?: ReactNode;
  whoLeft: string[];
  whoRight: string[];
  verdict: ReactNode;
  faqs: CompareFaq[];
  leftLink?: { label: string; to: string };
  rightLink?: { label: string; to: string };
};

export function CompareHub({
  eyebrow, title, intro, leftBrand, rightBrand, rows, intro2, whoLeft, whoRight, verdict, faqs, leftLink, rightLink,
}: CompareHubProps) {
  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Vergelijken", to: "/vergelijken" }, { label: `${leftBrand} vs ${rightBrand}` }]} />
      </div>
      <PageHeader eyebrow={eyebrow} title={title} description={intro} />


      <section className="py-12 lg:py-16 bg-background border-b border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          {intro2 && <div className="prose prose-invert max-w-none text-foreground/80 leading-relaxed mb-10">{intro2}</div>}

          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface">
                <tr>
                  <th className="text-left p-4 text-xs uppercase tracking-[0.2em] text-foreground/50 font-medium">Specificatie</th>
                  <th className="text-left p-4 font-display text-base">{leftBrand}</th>
                  <th className="text-left p-4 font-display text-base">{rightBrand}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.label} className={i % 2 === 0 ? "bg-background" : "bg-surface/40"}>
                    <td className="p-4 text-foreground/60">{r.label}</td>
                    <td className="p-4 font-medium">{r.left}</td>
                    <td className="p-4 font-medium">{r.right}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-6">
            <WhoBlock title={`Kies ${leftBrand} als…`} items={whoLeft} link={leftLink} />
            <WhoBlock title={`Kies ${rightBrand} als…`} items={whoRight} link={rightLink} />
          </div>

          <div className="mt-12 rounded-3xl border border-brand/30 bg-surface p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">Ons oordeel</p>
            <div className="prose prose-invert max-w-none text-foreground/85 leading-relaxed">{verdict}</div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-surface border-b border-border">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <h2 className="font-display text-3xl font-semibold mb-8">Veelgestelde vragen</h2>
          <div className="divide-y divide-border border-y border-border">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                  <span className="font-semibold text-foreground/90">{f.q}</span>
                  <span className="text-brand text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-foreground/70 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/contact" className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand">
              Vraag persoonlijk advies <ArrowRight className="size-4 ml-2" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

function WhoBlock({ title, items, link }: { title: string; items: string[]; link?: { label: string; to: string } }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h3 className="font-display text-lg font-semibold mb-4">{title}</h3>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
            <CheckCircle2 className="size-4 text-brand mt-0.5 shrink-0" /> {i}
          </li>
        ))}
      </ul>
      {link && (
        <a href={link.to} className="mt-5 inline-flex items-center gap-2 text-brand text-sm font-semibold hover:gap-3 transition-all">
          {link.label} <ArrowRight className="size-4" />
        </a>
      )}
    </div>
  );
}

export function compareHubHead({
  path, title, desc, faqs, leftBrand, rightBrand,
}: { path: string; title: string; desc: string; faqs: CompareFaq[]; leftBrand: string; rightBrand: string }) {
  const SITE = "https://ewaves.nl";
  const url = `${SITE}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:url", content: url },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article",
            headline: title,
            description: desc,
            url,
            author: { "@type": "Organization", name: "EWaves" },
            publisher: { "@id": `${SITE}/#organization` },
            about: [
              { "@type": "Thing", name: leftBrand },
              { "@type": "Thing", name: rightBrand },
            ],
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE },
              { "@type": "ListItem", position: 2, name: "Vergelijken", item: `${SITE}/vergelijken` },
              { "@type": "ListItem", position: 3, name: `${leftBrand} vs ${rightBrand}`, item: url },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ],
      }),
    }],
  };
}
