import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  ShoppingBag,
  Phone,
  MessageCircle,
  ArrowUpRight,
  Zap,
} from "lucide-react";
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
    <header className="fixed top-0 inset-x-0 z-50">
      {/* Subtle hairline at top */}
      <div
        className={`h-px w-full bg-gradient-to-r from-transparent via-brand/40 to-transparent transition-opacity duration-500 ${
          scrolled || open ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden
      />

      {/* Header surface */}
      <div
        className={`transition-all duration-500 ${
          scrolled || open
            ? "bg-background/85 backdrop-blur-xl border-b border-border shadow-[0_8px_30px_-12px_rgba(0,0,0,0.5)]"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4 lg:gap-6">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 group"
            aria-label={content.company.name}
          >
            <span className="relative flex items-center justify-center size-10 rounded-xl bg-gradient-to-br from-brand to-brand/70 shadow-lg shadow-brand/25 group-hover:shadow-brand/45 group-hover:scale-[1.03] transition-all duration-300">
              <Zap
                className="size-5 text-brand-foreground fill-brand-foreground"
                strokeWidth={2.5}
              />
              <span className="absolute inset-0 rounded-xl bg-brand/30 blur-md -z-10 animate-pulse-glow" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-[17px] font-bold tracking-tight text-foreground">
                {content.company.name.toUpperCase()}
              </span>
              <span className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
                E-Cross · Heemstede
              </span>
            </div>
          </Link>

          {/* Nav pills */}
          <nav className="hidden lg:flex items-center gap-0.5 p-1 rounded-full border border-border/60 bg-background/50 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            {links.map((l) => {
              const active =
                pathname === l.to || pathname.startsWith(l.to + "/");
              return (
                <a
                  key={l.to + l.label}
                  href={l.to}
                  className={`relative px-4 py-2 text-[13px] font-medium rounded-full whitespace-nowrap transition-all duration-200 ${
                    active
                      ? "text-brand-foreground bg-brand shadow-[0_4px_14px_-4px_color-mix(in_oklab,var(--brand)_60%,transparent)]"
                      : "text-foreground/70 hover:text-foreground hover:bg-foreground/5"
                  }`}
                >
                  {l.label}
                </a>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <a
              href={`tel:${content.company.phone.replace(/\s/g, "")}`}
              className="hidden md:inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-border/80 bg-background/30 hover:border-brand/40 hover:text-brand hover:bg-brand/5 transition-all text-sm font-medium"
              aria-label="Bel ons"
            >
              <Phone className="size-[15px]" />
              <span className="hidden xl:inline font-mono text-[12px] tracking-tight">
                {content.company.phone}
              </span>
            </a>
            <a
              href={`whatsapp://send?phone=${content.company.whatsapp.replace(/\D/g, "")}`}
              className="hidden md:inline-flex size-10 rounded-full border border-border/80 bg-background/30 items-center justify-center hover:border-[#25D366]/50 hover:text-[#25D366] hover:bg-[#25D366]/5 transition-all"
              aria-label="WhatsApp ons"
            >
              <MessageCircle className="size-[18px]" />
            </a>

            <Link
              to="/winkelwagen"
              className="relative inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-border/80 bg-background/30 hover:border-brand/40 hover:text-brand hover:bg-brand/5 transition-all text-sm font-medium"
              aria-label="Winkelwagen"
            >
              <ShoppingBag className="size-[15px]" />
              {count > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand text-brand-foreground text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {count}
                </span>
              )}
            </Link>

            {content.nav.cta_label && (
              <a
                href={content.nav.cta_to}
                className="hidden md:inline-flex items-center gap-1.5 h-10 pl-5 pr-4 rounded-full bg-brand text-brand-foreground text-[13px] font-semibold hover:opacity-90 transition-all glow-brand group whitespace-nowrap"
              >
                {content.nav.cta_label}
                <ArrowUpRight className="size-[15px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}

            <button
              className="lg:hidden size-10 rounded-full border border-border/80 bg-background/30 flex items-center justify-center hover:border-brand/40 hover:text-brand transition-all"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Sluit menu" : "Open menu"}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 py-5 grid gap-1">
            {links.map((l) => {
              const active =
                pathname === l.to || pathname.startsWith(l.to + "/");
              return (
                <a
                  key={l.to + l.label}
                  href={l.to}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-brand text-brand-foreground shadow-[0_4px_14px_-4px_color-mix(in_oklab,var(--brand)_60%,transparent)]"
                      : "text-foreground/80 hover:bg-foreground/5 hover:text-foreground"
                  }`}
                >
                  <span>{l.label}</span>
                  <ArrowUpRight
                    className={`size-4 ${active ? "opacity-100" : "opacity-40"}`}
                  />
                </a>
              );
            })}

            <div className="mt-4 pt-4 border-t border-border/60 flex flex-col gap-2">
              <a
                href={`tel:${content.company.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground/80 hover:bg-foreground/5"
              >
                <Phone className="size-4" />
                <span className="font-mono">{content.company.phone}</span>
              </a>
              <a
                href={`whatsapp://send?phone=${content.company.whatsapp.replace(/\D/g, "")}`}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground/80 hover:bg-foreground/5"
              >
                <MessageCircle className="size-4" />
                <span>Stuur WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
