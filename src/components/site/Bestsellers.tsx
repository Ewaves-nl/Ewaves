import surron from "@/assets/bike-surron.jpg";
import talaria from "@/assets/bike-talaria.jpg";
import eride from "@/assets/bike-eride.jpg";

const bikes = [
  {
    name: "Sur-Ron Light Bee X",
    img: surron,
    range: "110 km",
    speed: "75 km/u",
    power: "6 kW",
    price: "€ 4.499",
  },
  {
    name: "Talaria Sting R MX4",
    img: talaria,
    range: "120 km",
    speed: "85 km/u",
    power: "8 kW",
    price: "€ 4.799",
  },
  {
    name: "E-Ride Pro SR",
    img: eride,
    range: "140 km",
    speed: "100 km/u",
    power: "12 kW",
    price: "€ 6.499",
  },
];

export function Bestsellers() {
  return (
    <section id="motoren" className="relative py-28 lg:py-40 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-16 gap-6 flex-wrap">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">
              Bestsellers
            </p>
            <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
              De meest gekozen modellen.
            </h2>
          </div>
          <a href="#" className="text-sm text-foreground/70 hover:text-neon transition-colors">
            Alle motoren →
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bikes.map((b) => (
            <article
              key={b.name}
              className="group relative rounded-3xl border border-border bg-surface overflow-hidden hover:border-neon/50 transition-all duration-500"
            >
              <div className="aspect-[4/3] overflow-hidden bg-background">
                <img
                  src={b.img}
                  alt={b.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-7">
                <h3 className="font-display text-2xl font-semibold mb-5">{b.name}</h3>
                <dl className="grid grid-cols-3 gap-3 mb-6 text-center">
                  {[
                    ["Actieradius", b.range],
                    ["Topsnelheid", b.speed],
                    ["Vermogen", b.power],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-background py-3">
                      <dd className="font-display text-lg font-semibold text-neon">{v}</dd>
                      <dt className="text-[10px] uppercase tracking-wider text-foreground/50 mt-1">{k}</dt>
                    </div>
                  ))}
                </dl>
                <div className="flex items-center justify-between pt-5 border-t border-border">
                  <div>
                    <div className="text-xs text-foreground/50 uppercase tracking-wider">Vanaf</div>
                    <div className="font-display text-2xl font-semibold">{b.price}</div>
                  </div>
                  <button className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-neon text-neon-foreground text-sm font-semibold hover:opacity-90 transition">
                    Bekijk →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
