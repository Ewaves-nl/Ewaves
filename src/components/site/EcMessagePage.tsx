import type { ReactNode } from "react";
import { Layout } from "./Layout";
import { EcPageHero } from "./EcPageHero";
import { EcBackdrop } from "./EcMedia";

/** Full page for "niet gevonden" / error states in the shared style. */
export function EcMessagePage({ eyebrow = "Melding", title, accent, text, actions, alert }: { eyebrow?: string; title: string; accent?: string; text?: ReactNode; actions?: ReactNode; alert?: boolean }) {
  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop has-backdrop">
        <EcBackdrop />
        <EcPageHero eyebrow={eyebrow} title={title} accent={accent} />
        <div className="ec-container">
          <div className="ec-empty" role={alert ? "alert" : undefined}>
            {text && <p>{text}</p>}
            {actions && <div className="ec-empty-actions">{actions}</div>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
