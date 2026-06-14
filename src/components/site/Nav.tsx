import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingBag, Phone, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSiteContent } from "@/lib/site-content";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();
  const content = useSiteContent();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const links = content.nav.items;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled || open ? "bg-background/85 backdrop-blur-xl border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="size-2 rounded-full bg-brand animate-pulse-glow" />
          <span className="font-display text-xl font-semibold tracking-tight">
            {content.company.name.toUpperCase()}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm text-foreground/80">
          {links.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <a key={l.to + l.label} href={l.to}
                 className={`transition-colors hover:text-brand ${active ? "text-brand" : ""}`}>
                {l.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${content.company.phone.replace(/\s/g, "")}`}
            className="hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-full border border-border hover:border-brand hover:text-brand transition-colors text-sm font-medium"
            aria-label="Bel ons"
          >
            <Phone className="size-3.5" />
            <span className="hidden xl:inline">{content.company.phone}</span>
          </a>
          <a
            href={`https://web.whatsapp.com/send?phone=${content.company.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex size-10 rounded-full border border-border items-center justify-center hover:border-brand hover:text-brand transition-colors"
            aria-label="WhatsApp ons"
          >
            <MessageCircle className="size-4" />
          </a>
          <Link to="/winkelwagen" className="relative size-10 rounded-full border border-border flex items-center justify-center hover:border-brand hover:text-brand transition-colors" aria-label="Winkelwagen">
            <ShoppingBag className="size-4" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {content.nav.cta_label && (
            <a href={content.nav.cta_to} className="hidden md:inline-flex items-center h-10 px-5 rounded-full bg-brand text-brand-foreground text-sm font-semibold hover:opacity-90 transition glow-brand">
              {content.nav.cta_label}
            </a>
          )}
          <button className="lg:hidden size-10 rounded-full border border-border flex items-center justify-center" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border">
          <div className="mx-auto max-w-7xl px-6 py-6 grid gap-2">
            {links.map((l) => (
              <a key={l.to + l.label} href={l.to} className="py-2 text-foreground/90 hover:text-brand transition-colors">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
