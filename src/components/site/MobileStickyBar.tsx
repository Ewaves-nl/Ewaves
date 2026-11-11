import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Phone, MessageCircle, ArrowRight, Tag } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";

/**
 * Mobile bottom bar with Bellen / WhatsApp / Occasions / Motoren.
 * Phones only, hidden in admin/auth/checkout and on product detail pages (they show their own buy bar),
 * and only after a short scroll so the hero stays clean.
 */
export function MobileStickyBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { company } = useSiteContent();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 280);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hide =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/reset-password") ||
    /^\/(e-crossers|onderdeel)\/[^/]+\/?$/.test(pathname);

  if (hide) return null;

  const phoneTel = company.phone.replace(/\s|\+/g, (m) => (m === "+" ? "+" : ""));
  const wa = company.whatsapp.replace(/\D/g, "");

  return (
    <div className={`ec-mobilebar lg:hidden${visible ? " is-visible" : ""}`} aria-hidden={!visible} inert={!visible}>
      <nav className="ec-mobilebar-grid" aria-label="Snel contact">
        <a href={`tel:${phoneTel}`} aria-label="Bel ons"><Phone aria-hidden="true" />Bellen</a>
        <a href={`whatsapp://send?phone=${wa}`} aria-label="WhatsApp ons"><MessageCircle aria-hidden="true" />WhatsApp</a>
        <a href="/occasions" aria-label="Bekijk occasions"><Tag aria-hidden="true" />Occas.</a>
        <a href="/e-crossers" className="is-primary" aria-label="Bekijk motoren"><ArrowRight aria-hidden="true" />Motoren</a>
      </nav>
    </div>
  );
}
