import surron from "@/assets/bike-surron.jpg";
import talaria from "@/assets/bike-talaria.jpg";
import eride from "@/assets/bike-eride.jpg";
import bike79 from "@/assets/bike-79bike.jpg";
import altis from "@/assets/bike-altis.jpg";

const brands = [
  { name: "Sur-Ron", from: "€ 4.499", img: surron, tag: "Light Bee X" },
  { name: "Talaria", from: "€ 4.799", img: talaria, tag: "Sting R MX4" },
  { name: "E-Ride Pro", from: "€ 5.299", img: eride, tag: "SS / SR" },
  { name: "79Bike", from: "€ 5.999", img: bike79, tag: "Falcon M" },
  { name: "Altis", from: "€ 4.999", img: altis, tag: "Off-road" },
];

export function Brands() {
  return (
    <section id="merken" className="relative py-28 lg:py-40 bg-surface">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">
              Onze merken
            </p>
            <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
              De beste merken. Onder één dak.
            </h2>
          </div>
          <p className="text-foreground/60 max-w-md">
            Officieel dealer van de meest gewilde e-crossers. Geselecteerd op
            kwaliteit, prestatie en betrouwbaarheid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((b, i) => (
            <a
              key={b.name}
              href="#motoren"
              className={`group relative overflow-hidden rounded-3xl border border-border bg-background hover:border-neon/50 transition-all duration-500 ${
                i === 0 ? "lg:col-span-2 lg:row-span-1" : ""
              }`}
            >
              <div className={`relative overflow-hidden ${i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                <img
                  src={b.img}
                  alt={b.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute top-5 left-5 text-xs uppercase tracking-[0.25em] text-foreground/60">
                  {b.tag}
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8 flex items-end justify-between">
                <div>
                  <h3 className="font-display text-3xl lg:text-4xl font-semibold">{b.name}</h3>
                  <p className="text-sm text-foreground/60 mt-1">Vanaf {b.from}</p>
                </div>
                <span className="size-12 rounded-full border border-border flex items-center justify-center text-foreground/80 group-hover:bg-neon group-hover:text-neon-foreground group-hover:border-neon transition-all">
                  →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
