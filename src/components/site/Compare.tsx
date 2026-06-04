const rows = [
  { label: "Onderhoud", electric: "Minimaal", gas: "Regelmatig & duur" },
  { label: "Vermogen", electric: "Direct koppel", gas: "Bouwt langzaam op" },
  { label: "Geluid", electric: "Vrijwel stil", gas: "Luid" },
  { label: "Gebruikskosten", electric: "± € 0,30 / uur", gas: "± € 5 / uur" },
  { label: "Uitstoot", electric: "0 g/km CO₂", gas: "Hoge uitstoot" },
];

export function Compare() {
  return (
    <section className="relative py-28 lg:py-40 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">Waarom elektrisch</p>
          <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
            Sneller. Stiller. Slimmer.
          </h2>
        </div>

        <div className="rounded-3xl border border-border overflow-hidden">
          <div className="grid grid-cols-3 bg-surface text-sm uppercase tracking-wider text-foreground/60">
            <div className="p-5 lg:p-7" />
            <div className="p-5 lg:p-7 border-l border-border text-neon font-semibold">Elektrisch</div>
            <div className="p-5 lg:p-7 border-l border-border">Benzine</div>
          </div>
          {rows.map((r, i) => (
            <div
              key={r.label}
              className={`grid grid-cols-3 border-t border-border ${i % 2 === 1 ? "bg-surface/40" : ""}`}
            >
              <div className="p-5 lg:p-7 text-foreground/70">{r.label}</div>
              <div className="p-5 lg:p-7 border-l border-border font-medium">{r.electric}</div>
              <div className="p-5 lg:p-7 border-l border-border text-foreground/50">{r.gas}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
