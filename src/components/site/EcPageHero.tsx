import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";

/** Renders `text` with the (last) occurrence of `accent` in the header accent colour. */
export function AccentTitle({ text, accent }: { text: string; accent?: string }) {
  const at = accent ? text.lastIndexOf(accent) : -1;
  if (!accent || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="ec-hero-title-accent">{accent}</span>
      {text.slice(at + accent.length)}
    </>
  );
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
      {eyebrow && <p className="ec-eyebrow">{eyebrow}</p>}
      <h1><AccentTitle text={title} accent={accent} /></h1>
      {tagline && <p className="ec-hero-tagline">{tagline}</p>}
      {intro && <p className="ec-hero-intro">{intro}</p>}
      {usps && usps.length > 0 && (
        <ul className="ec-usps">
          {usps.map(({ icon: Icon, label }) => (
            <li key={label}><Icon aria-hidden="true" />{label}</li>
          ))}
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
