import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";

/**
 * Headings are plain text: no single highlighted word. `accent` is still accepted so existing
 * call sites keep working, but it no longer changes the output.
 */
export function AccentTitle({ text }: { text: string; accent?: string }) {
  return <>{text}</>;
}

export type EcUsp = { icon: LucideIcon; label: string };

/**
 * Shared page header in the e-crossers style: orange eyebrow, italic uppercase H1 with one accent word,
 * intro, optional USP row and the orange gradient line. Replaces the old PageHeader.
 */
export function EcPageHero({
  eyebrow,
  title,
  accent,
  intro,
  tagline,
  usps,
  breadcrumbs,
  className,
  media,
  mediaMode = "side",
  children,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  intro?: string;
  /** Short slogan shown between the H1 and the intro (keeps the keyword in the H1). */
  tagline?: string;
  usps?: EcUsp[];
  breadcrumbs?: BreadcrumbItem[];
  /** Extra modifier, e.g. "is-article" for long article titles. */
  className?: string;
  /** Photo/video next to the text ("side") or as a dark backdrop ("background"). */
  media?: ReactNode;
  mediaMode?: "side" | "background";
  children?: ReactNode;
}) {
  const side = !!media && mediaMode === "side";
  const bg = !!media && mediaMode === "background";
  const copy = (
    <>
      <h1><AccentTitle text={title} accent={accent} /></h1>
      {intro && <p className="ec-hero-intro">{intro}</p>}
      {usps && usps.length > 0 && (
        <ul className="ec-usps">
          {usps.map(({ label }) => <li key={label}>{label}</li>)}
        </ul>
      )}
      {children}
    </>
  );
  const mod = `${side ? " has-media" : ""}${bg ? " has-bg" : ""}${className ? ` ${className}` : ""}`;
  return (
    <section className={`ec-overview ec-hero ec-page-hero${mod}`}>
      {bg && <div className="ec-page-hero-bg" aria-hidden="true">{media}</div>}
      <div className="ec-container relative">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="ec-page-crumbs" />}
        {side ? (
          <div className="ec-page-hero-grid">
            <div className="ec-page-hero-copy">{copy}</div>
            <div className="ec-page-hero-media">{media}</div>
          </div>
        ) : copy}
      </div>
    </section>
  );
}
