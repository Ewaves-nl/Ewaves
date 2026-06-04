import heroBike from "@/assets/hero-bike.jpg";

export function Hero() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Background image (used as cinematic placeholder for the video) */}
      <div className="absolute inset-0">
        <img
          src={heroBike}
          alt="Premium elektrische crossmotor"
          width={1920}
          height={1080}
          className="w-full h-full object-cover opacity-80 animate-float"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background" />
        <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" />
      </div>

      {/* Ambient neon glow */}
      <div className="pointer-events-none absolute -left-32 top-1/3 h-[40rem] w-[40rem] rounded-full blur-[160px] opacity-20 bg-neon" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 pt-40 pb-24 min-h-screen flex flex-col justify-between">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 backdrop-blur px-3 py-1 text-xs uppercase tracking-[0.2em] text-foreground/70 mb-8">
            <span className="size-1.5 rounded-full bg-neon animate-pulse-glow" />
            #1 e-crosser specialist · Amsterdam
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-semibold leading-[0.95] tracking-tight text-balance">
            De toekomst van{" "}
            <span className="text-neon text-glow">elektrisch</span> rijden.
          </h1>

          <p className="mt-8 max-w-xl text-lg text-foreground/70 leading-relaxed">
            Premium elektrische crossmotoren, direct uit voorraad leverbaar.
            Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, Altis en 79Bike.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#motoren"
              className="group inline-flex items-center gap-2 h-14 px-8 rounded-full bg-neon text-neon-foreground font-semibold hover:opacity-90 transition glow-neon"
            >
              Bekijk motoren
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <a
              href="#proefrit"
              className="inline-flex items-center gap-2 h-14 px-8 rounded-full border border-border bg-surface/40 backdrop-blur hover:bg-surface/80 transition font-medium"
            >
              Plan proefrit
            </a>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl text-sm">
          {[
            "Officieel dealer",
            "2 jaar garantie",
            "Snelle levering",
            "Eigen werkplaats",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 rounded-2xl border border-border bg-surface/40 backdrop-blur px-4 py-3"
            >
              <span className="text-neon">✓</span>
              <span className="text-foreground/80">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-foreground/40">
        scroll
      </div>
    </section>
  );
}
