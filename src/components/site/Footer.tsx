import { Link } from "@tanstack/react-router";

export function Footer() {
  const cols: Array<{
    title: string;
    links: Array<{ to: string; label: string; search?: Record<string, string> }>;
  }> = [
    {
      title: "Motoren",
      links: [
        { to: "/e-crossers", label: "Alle modellen" },
        { to: "/occasions", label: "Occasions" },
        { to: "/e-crossers", label: "Instap modellen", search: { cat: "instap" } },
        { to: "/e-crossers", label: "Gevorderde modellen", search: { cat: "gevorderd" } },
        { to: "/e-crossers", label: "High-end modellen", search: { cat: "high-end" } },
      ],
    },
    {
      title: "Shop",
      links: [
        { to: "/onderdelen", label: "Onderdelen" },
        { to: "/accessoires", label: "Accessoires" },
        { to: "/winkelwagen", label: "Winkelwagen" },
      ],
    },
    {
      title: "Service",
      links: [
        { to: "/werkplaats", label: "Werkplaats" },
        { to: "/service", label: "Service & garantie" },
        { to: "/contact", label: "Afspraak maken" },
      ],
    },
    {
      title: "Bedrijf",
      links: [
        { to: "/over-ons", label: "Over EWaves" },
        { to: "/blog", label: "Blog & nieuws" },
        { to: "/contact", label: "Contact" },
      ],
    },
  ];

  return (
    <footer className="relative bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
        <div className="grid lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2 max-w-md">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <span className="size-2 rounded-full bg-brand animate-pulse-glow" />
              <span className="font-display text-2xl font-semibold tracking-tight">
                EWAVES
              </span>
            </Link>
            <p className="text-foreground/60 leading-relaxed">
              Dé Nederlandse specialist in elektrische crossmotoren. Verkoop,
              onderdelen, accessoires en eigen werkplaats onder één dak.
            </p>
            <div className="mt-8 space-y-1.5 text-sm text-foreground/70">
              <div className="font-semibold text-foreground">EWaves Showroom</div>
              <div>Cruquiusweg 114A-04</div>
              <div>2103 LT Heemstede</div>
              <div className="pt-2">
                <a href="mailto:info@ewaves.nl" className="hover:text-brand">
                  info@ewaves.nl
                </a>
              </div>
              <div>
                <a href="tel:+31639291034" className="hover:text-brand">
                  +31 6 39291034
                </a>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <a
                href="https://instagram.com/ewaves.nl"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-border px-4 py-1.5 hover:border-brand hover:text-brand transition"
              >
                Instagram
              </a>
              <a
                href="https://tiktok.com/@ewaves.nl"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-border px-4 py-1.5 hover:border-brand hover:text-brand transition"
              >
                TikTok
              </a>
              <a
                href="https://youtube.com/@ewaves"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-border px-4 py-1.5 hover:border-brand hover:text-brand transition"
              >
                YouTube
              </a>
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-5">
                {c.title}
              </div>
              <ul className="space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l.to + l.label}>
                    <Link
                      to={l.to}
                      search={l.search as never}
                      className="text-foreground/80 hover:text-brand transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-xs text-foreground/40">
            © {new Date().getFullYear()} EWaves. Bezorging in Nederland, België
            en Duitsland.
          </p>
          <div className="flex gap-6 text-xs text-foreground/40">
            <Link to="/contact" className="hover:text-foreground/80">Contact</Link>
            <Link to="/service" className="hover:text-foreground/80">Service & garantie</Link>
            <Link to="/over-ons" className="hover:text-foreground/80">Over ons</Link>
          </div>
        </div>
      </div>

      <div className="pointer-events-none select-none overflow-hidden">
        <div className="font-display text-[18vw] leading-none font-semibold text-foreground/[0.03] text-center -mb-[3vw]">
          EWAVES
        </div>
      </div>
    </footer>
  );
}
