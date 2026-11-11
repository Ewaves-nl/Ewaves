import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  ShoppingBag,
  Phone,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSiteContent } from "@/lib/site-content";
import ewavesLogo from "@/assets/ewaves-logo.svg";
import { Button } from "@/components/ui/button";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();
  const content = useSiteContent();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = () => setOpen(false);
    const desktop = window.matchMedia("(min-width: 1280px)");
    desktop.addEventListener("change", close);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        toggleRef.current?.focus();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(headerRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])
        .filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const links = content.nav.items;
  const subnavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const active = subnavRef.current?.querySelector<HTMLElement>(".is-active");
    active?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <header ref={headerRef} className={`ewaves-header fixed top-0 inset-x-0 z-50 ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <div className="ewaves-header-row mx-auto w-full max-w-[1600px] px-5 sm:px-8 xl:px-6 2xl:px-10 flex items-center justify-between gap-5">
          <Link
            to="/"
            className="ewaves-header-logo flex items-center shrink-0"
            aria-label="EWaves.nl"
          >
            <img
              src={ewavesLogo}
              alt="EWaves.nl"
              width={921}
              height={417}
              className="block h-9 xl:h-12 w-auto"
            />
          </Link>

          <nav aria-label="Hoofdnavigatie" className="hidden xl:flex items-center gap-4 2xl:gap-6">
            {links.map((l) => {
              const active =
                pathname === l.to || pathname.startsWith(l.to + "/");
              return (
                <a
                  key={l.to + l.label}
                  href={l.to}
                  aria-current={active ? "page" : undefined}
                  className={`ewaves-nav-link relative py-3 text-[11px] 2xl:text-xs font-bold uppercase whitespace-nowrap ${active ? "is-active" : ""}`}
                >
                  {l.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 xl:gap-1.5 2xl:gap-2">
            <Button asChild variant="ghost" size="icon" className="ewaves-icon hidden min-[360px]:inline-flex"><a
              href={`tel:${content.company.phone.replace(/\s/g, "")}`}
              aria-label="Bel ons"
              title="Bel ons"
            >
              <Phone className="size-[15px]" />
            </a></Button>
            <Button asChild variant="ghost" size="icon" className="ewaves-icon hidden min-[360px]:inline-flex"><a
              href={`whatsapp://send?phone=${content.company.whatsapp.replace(/\D/g, "")}`}
              aria-label="WhatsApp ons"
              title="WhatsApp ons"
            >
              <MessageCircle className="size-[18px]" />
            </a></Button>

            <Button asChild variant="ghost" size="icon" className="ewaves-icon relative"><Link
              to="/winkelwagen"
              aria-label={count > 0 ? `Winkelwagen, ${count} artikelen` : "Winkelwagen"}
              title="Winkelwagen"
            >
              <ShoppingBag className="size-[15px]" />
              {count > 0 && (
                <span className="ewaves-cart-count absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link></Button>

            {content.nav.cta_label && (
              <Button asChild variant="ghost" className="ewaves-header-cta hidden xl:inline-flex ml-2"><a
                href={content.nav.cta_to}
              >
                <span>{content.nav.cta_label}</span>
                <ArrowUpRight />
              </a></Button>
            )}

            <Button ref={toggleRef} variant="ghost" size="icon"
              className="ewaves-icon xl:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Sluit menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="ewaves-mobile-menu"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>

      {!open && (
        <nav ref={subnavRef} aria-label="Navigatie" className="ewaves-subnav md:hidden flex items-center gap-5 px-5 overflow-x-auto whitespace-nowrap">
          {links.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <a
                key={l.to + l.label}
                href={l.to}
                aria-current={active ? "page" : undefined}
                className={`ewaves-nav-link relative py-2.5 text-[11px] font-bold uppercase shrink-0 ${active ? "is-active" : ""}`}
              >
                {l.label}
              </a>
            );
          })}
        </nav>
      )}

      {/* Mobile menu */}
      {open && (
        <div id="ewaves-mobile-menu" className="ewaves-mobile-menu xl:hidden flex flex-col overflow-y-auto px-6 sm:px-8 pt-4 pb-8">
          <nav aria-label="Mobiele navigatie" className="flex flex-col">
            {links.map((l) => {
              const active =
                pathname === l.to || pathname.startsWith(l.to + "/");
              return (
                <a
                  key={l.to + l.label}
                  href={l.to}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`ewaves-mobile-link flex items-center justify-between py-3 text-2xl sm:text-3xl font-bold uppercase ${active ? "is-active" : ""}`}
                >
                  <span>{l.label}</span>
                  <ArrowUpRight
                    className={`size-4 ${active ? "opacity-100" : "opacity-40"}`}
                  />
                </a>
              );
            })}

          </nav>
            <div className="ewaves-mobile-actions mt-auto pt-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="ghost" className="ewaves-icon ewaves-contact"><a
                href={`tel:${content.company.phone.replace(/\s/g, "")}`}
              >
                <Phone className="size-4" />
                <span>Bel ons</span>
              </a></Button>
              <Button asChild variant="ghost" className="ewaves-icon ewaves-contact"><a
                href={`whatsapp://send?phone=${content.company.whatsapp.replace(/\D/g, "")}`}
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp</span>
              </a></Button>
              </div>
              {content.nav.cta_label && <Button asChild variant="ghost" className="ewaves-header-cta ewaves-mobile-cta"><a href={content.nav.cta_to} onClick={() => setOpen(false)}><span>{content.nav.cta_label}</span><ArrowUpRight /></a></Button>}
            </div>
        </div>
      )}
    </header>
  );
}
