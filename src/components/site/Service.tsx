import workshop from "@/assets/workshop.jpg";

const services = ["Onderhoud", "Reparaties", "Originele onderdelen", "2 jaar garantie"];

export function Service() {
  return (
    <section id="service" className="relative py-28 lg:py-40 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative rounded-3xl overflow-hidden border border-border aspect-[4/5] lg:aspect-[4/4]">
            <img
              src={workshop}
              alt="EWaves werkplaats"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
            <div className="absolute bottom-6 left-6 text-xs uppercase tracking-[0.3em] text-foreground/80">
              Eigen werkplaats · Amsterdam
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">Werkplaats & service</p>
            <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
              Specialisten houden je motor op topniveau.
            </h2>
            <p className="mt-6 text-foreground/70 leading-relaxed max-w-lg">
              Onze monteurs zijn gespecialiseerd in elektrische crossmotoren. Van service
              tot tuning — alles onder één dak. Originele onderdelen, snelle doorlooptijd
              en eerlijk advies.
            </p>

            <ul className="mt-10 grid grid-cols-2 gap-3">
              {services.map((s) => (
                <li
                  key={s}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-4"
                >
                  <span className="size-2 rounded-full bg-neon" />
                  <span className="text-sm">{s}</span>
                </li>
              ))}
            </ul>

            <a
              href="#contact"
              className="mt-10 inline-flex items-center gap-2 h-12 px-7 rounded-full bg-neon text-neon-foreground font-semibold hover:opacity-90 transition glow-neon"
            >
              Maak afspraak →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
