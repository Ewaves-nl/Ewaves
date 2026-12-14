import type { ReactNode } from "react";
import { AccentTitle } from "./EcPageHero";

/** Section heading in the shared style: orange eyebrow, italic uppercase H2 with one accent word, optional intro and links. */
export function SectionHead({ eyebrow, title, accent, intro, action, id }: { eyebrow?: string; title: string; accent?: string; intro?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="ec-section-head">
      <div>
        <h2 id={id}><AccentTitle text={title} accent={accent} /></h2>
        {intro && <p>{intro}</p>}
      </div>
      {action && <div className="ec-section-links">{action}</div>}
    </div>
  );
}

/** Small text link ("Alle e-crossers"). */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="ec-more">
      {children}
    </a>
  );
}
