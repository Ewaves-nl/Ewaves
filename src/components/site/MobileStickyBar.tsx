import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Phone, MessageCircle, ShoppingBag } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";

/**
 * Mobiele sticky onderbalk met Bellen / WhatsApp / Bekijk motoren.
 * Verschijnt alleen op mobiel, niet in admin/checkout flow,
 * en pas nadat je een stukje gescrold hebt zodat de hero rust krijgt.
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
    pathname.startsWith("/reset-password");

  if (hide) return null;

  const phoneTel = company.phone.replace(/\s|\+/g, (m) => (m === "+" ? "+" : ""));
  const wa = company.whatsapp.replace(/\D/g, "");

  return (
    <div
      className={`lg:hidden fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!visible}
    >
      <div className="mx-auto max-w-md p-3">
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-background/95 backdrop-blur-xl p-2 shadow-2xl">
          <a
            href={`tel:${phoneTel}`}
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-surface hover:bg-surface/70 transition text-xs font-semibold"
            aria-label="Bel ons"
          >
            <Phone className="size-4 text-brand" />
            Bellen
          </a>
          <a
            href={`https://web.whatsapp.com/send?phone=${wa}`}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-surface hover:bg-surface/70 transition text-xs font-semibold"
            aria-label="WhatsApp ons"
          >
            <MessageCircle className="size-4 text-brand" />
            WhatsApp
          </a>
          <a
            href="/e-crossers"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl bg-brand text-brand-foreground hover:opacity-90 transition text-xs font-semibold"
            aria-label="Bekijk motoren"
          >
            <ShoppingBag className="size-4" />
            Motoren
          </a>
        </div>
      </div>
    </div>
  );
}
