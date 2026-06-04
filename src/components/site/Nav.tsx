import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";


const links = [
  { to: "/e-crossers", label: "E-Crossers" },
  { to: "/occasions", label: "Occasions" },
  { to: "/onderdelen", label: "Onderdelen" },
  { to: "/accessoires", label: "Accessoires" },
  { to: "/werkplaats", label: "Werkplaats" },
  { to: "/over-ons", label: "Over ons" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled || open
          ? "bg-background/85 backdrop-blur-xl border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="size-2 rounded-full bg-brand animate-pulse-glow" />
          <span className="font-display text-xl font-semibold tracking-tight">
            EWAVES
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm text-foreground/80">
          {links.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`transition-colors hover:text-brand ${
                  active ? "text-brand" : ""
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/winkelwagen"
            className="relative size-10 rounded-full border border-border flex items-center justify-center hover:border-brand hover:text-brand transition-colors"
            aria-label="Winkelwagen"
          >
            <ShoppingBag className="size-4" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          <Link
            to="/e-crossers"
            className="hidden md:inline-flex items-center h-10 px-5 rounded-full bg-brand text-brand-foreground text-sm font-semibold hover:opacity-90 transition glow-brand"
          >
            Bekijk motoren
          </Link>
          <button
            className="lg:hidden size-10 rounded-full border border-border flex items-center justify-center"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border">
          <div className="mx-auto max-w-7xl px-6 py-6 grid gap-2">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="py-2 text-foreground/90 hover:text-brand transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
