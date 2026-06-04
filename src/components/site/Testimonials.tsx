const reviews = [
  {
    name: "Lars van der Berg",
    role: "Sur-Ron eigenaar",
    quote:
      "Geweldige service en de motor reed binnen 24 uur op mijn oprit. Voelt echt premium aan vanaf de eerste seconde.",
    rating: 5,
  },
  {
    name: "Mark Jansen",
    role: "Talaria eigenaar",
    quote:
      "Het advies was top — ze hebben precies de juiste motor voor mij gevonden. De werkplaats is een ervaring apart.",
    rating: 5,
  },
  {
    name: "Sophie de Vries",
    role: "E-Ride Pro eigenaar",
    quote:
      "Echt het hoogste niveau. Geen gewone shop maar een specialist die snapt waar het om gaat.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="relative py-28 lg:py-40 bg-surface">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">Klantervaringen</p>
            <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
              4.9 / 5 op basis van 200+ reviews.
            </h2>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <figure
              key={r.name}
              className="rounded-3xl border border-border bg-background p-8 flex flex-col"
            >
              <div className="flex gap-1 mb-6 text-neon">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <span key={i}>★</span>
                ))}
              </div>
              <blockquote className="text-lg leading-relaxed text-foreground/90 flex-1">
                "{r.quote}"
              </blockquote>
              <figcaption className="mt-8 pt-6 border-t border-border">
                <div className="font-semibold">{r.name}</div>
                <div className="text-sm text-foreground/50">{r.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
