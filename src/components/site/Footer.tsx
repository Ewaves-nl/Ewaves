export function Footer() {
  const cols = [
    { title: "Motoren", links: ["Sur-Ron", "Talaria", "E-Ride Pro", "79Bike", "Altis"] },
    { title: "Service", links: ["Werkplaats", "Onderhoud", "Onderdelen", "Garantie"] },
    { title: "Bedrijf", links: ["Over ons", "Contact", "Showroom", "Carrière"] },
    { title: "Klantenservice", links: ["Veelgestelde vragen", "Levering", "Retour", "Algemene voorwaarden"] },
  ];

  return (
    <footer id="contact" className="relative bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-24">
        <div className="grid lg:grid-cols-5 gap-12 mb-20">
          <div className="lg:col-span-2 max-w-md">
            <div className="flex items-center gap-2 mb-6">
              <span className="size-2 rounded-full bg-neon animate-pulse-glow" />
              <span className="font-display text-2xl font-semibold tracking-tight">EWAVES</span>
            </div>
            <p className="text-foreground/60 leading-relaxed">
              Dé Nederlandse specialist in premium elektrische crossmotoren. Gevestigd in
              regio Amsterdam.
            </p>
            <div className="mt-8 space-y-2 text-sm text-foreground/70">
              <div>info@ewaves.nl</div>
              <div>+31 (0) 20 000 0000</div>
              <div>Amsterdam, Nederland</div>
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-5">
                {c.title}
              </div>
              <ul className="space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-foreground/80 hover:text-neon transition-colors">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-10 border-t border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-xs text-foreground/40">
            © {new Date().getFullYear()} EWaves. Alle rechten voorbehouden.
          </p>
          <div className="flex gap-6 text-xs text-foreground/40">
            <a href="#" className="hover:text-foreground/80">Privacy</a>
            <a href="#" className="hover:text-foreground/80">Cookies</a>
            <a href="#" className="hover:text-foreground/80">Voorwaarden</a>
          </div>
        </div>
      </div>

      {/* huge background wordmark */}
      <div className="pointer-events-none select-none overflow-hidden">
        <div className="font-display text-[18vw] leading-none font-semibold text-foreground/[0.03] text-center -mb-[3vw]">
          EWAVES
        </div>
      </div>
    </footer>
  );
}
