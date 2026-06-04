const stats = [
  { value: "500+", label: "Motoren geleverd" },
  { value: "4.9/5", label: "Klantwaardering" },
  { value: "48u", label: "Gem. verzending" },
  { value: "2 jaar", label: "Garantie" },
];

export function Stats() {
  return (
    <section className="relative py-28 lg:py-40 bg-background border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">
            Waarom EWaves
          </p>
          <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
            Specialisten in elektrisch crossen.
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-3xl overflow-hidden">
          {stats.map((s) => (
            <div
              key={s.label}
              className="group bg-background p-8 lg:p-12 hover:bg-surface transition-colors"
            >
              <div className="font-display text-5xl lg:text-7xl font-semibold text-foreground group-hover:text-neon transition-colors">
                {s.value}
              </div>
              <div className="mt-3 text-sm text-foreground/60 uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
