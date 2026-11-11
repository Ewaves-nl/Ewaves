import { Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "./EcPageHero";
import { SectionHead, MoreLink } from "./EcSection";
import { DetailFaq } from "./ProductDetailKit";
import { ArrowUpRight, Scale } from "lucide-react";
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
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Vergelijken", to: "/vergelijken" }, { label: `${leftBrand} vs ${rightBrand}` }]}
          eyebrow={eyebrow}
          title={title}
          accent={title.includes(" vs ") ? title.slice(title.indexOf(" vs ") + 1, title.indexOf(" vs ") + 3) : undefined}
          intro={intro}
        />

        {intro2 && (
          <section className="ec-container">
            <div className="ec-article prose">{intro2}</div>
          </section>
        )}

        <section className="ec-section mt-16" aria-labelledby="compare-table-heading">
          <div className="ec-container ec-narrow">
            <SectionHead id="compare-table-heading" eyebrow="Specificaties" title={`${leftBrand} vs ${rightBrand}`} accent="vs" />
            <div className="ec-table-wrap">
              <table className="ec-table">
                <thead>
                  <tr>
                    <th scope="col">Specificatie</th>
                    <th scope="col" className="is-accent">{leftBrand}</th>
                    <th scope="col" className="is-accent">{rightBrand}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label}>
                      <td>{r.label}</td>
                      <td>{r.left}</td>
                      <td>{r.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ec-card-grid mt-10">
              <WhoBlock title={`Kies ${leftBrand} als…`} items={whoLeft} link={leftLink} />
              <WhoBlock title={`Kies ${rightBrand} als…`} items={whoRight} link={rightLink} />
            </div>

            <div className="ec-panel is-accent mt-10">
              <p className="ec-eyebrow flex items-center gap-2"><Scale className="size-4" aria-hidden="true" />Ons oordeel</p>
              <div className="prose mt-4">{verdict}</div>
            </div>
          </div>
        </section>

        <section className="ec-section is-band">
          <div className="ec-container ec-narrow">
            <SectionHead eyebrow="FAQ" title="Veelgestelde vragen" accent="vragen" />
            <DetailFaq faqs={faqs} />
            <div className="ec-center-cta">
              <Link to="/contact" className="ec-action">
                <span>Vraag persoonlijk advies <ArrowUpRight aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function WhoBlock({ title, items, link }: { title: string; items: string[]; link?: { label: string; to: string } }) {
  return (
    <div className="ec-panel">
      <h3>{title}</h3>
      <ul className="ec-list">
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
      {link && <div className="mt-4"><MoreLink href={link.to}>{link.label}</MoreLink></div>}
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
