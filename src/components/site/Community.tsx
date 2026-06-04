import community from "@/assets/community.jpg";
import surron from "@/assets/bike-surron.jpg";
import talaria from "@/assets/bike-talaria.jpg";
import eride from "@/assets/bike-eride.jpg";
import bike79 from "@/assets/bike-79bike.jpg";
import altis from "@/assets/bike-altis.jpg";

const images = [community, surron, talaria, eride, bike79, altis];

export function Community() {
  return (
    <section id="community" className="relative py-28 lg:py-40 bg-surface overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">Community</p>
            <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
              Word onderdeel van de EWaves community.
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-foreground/70 hover:text-neon transition-colors"
          >
            @ewaves.nl →
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {images.map((src, i) => (
            <a
              key={i}
              href="#"
              className={`group relative overflow-hidden rounded-2xl border border-border bg-background ${
                i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"
              }`}
            >
              <img
                src={src}
                alt="EWaves community"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 text-neon text-sm font-semibold transition-opacity">
                  Bekijk
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
