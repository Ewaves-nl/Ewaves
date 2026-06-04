import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import { ProductCard } from "@/components/site/ProductCard";
import { brands, categories, products } from "@/lib/products";
import { images, brandImage } from "@/lib/images";
import { ArrowRight, Wrench, Shield, Truck, MapPin } from "lucide-react";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title:
          "EWaves — Specialist in elektrische crossmotoren | Sur-Ron, Talaria, E-Ride Pro",
      },
      {
        name: "description",
        content:
          "EWaves is dé Nederlandse specialist in elektrische crossmotoren. Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en meer. Eigen werkplaats, garantie en snelle bezorging.",
      },
      {
        property: "og:title",
        content: "EWaves — Specialist in elektrische crossmotoren",
      },
      {
        property: "og:description",
        content:
          "Nieuwste e-crossers direct uit voorraad. Sur-Ron · Talaria · E-Ride Pro · 79Bike · Altis · Ventus · Stark.",
      },
    ],
  }),
  component: Home,
});

const featured = ["79bike-falcon-pro-l1e", "e-ride-pro-sr", "altis-sigma"];

function Home() {
  const featuredProducts = featured
    .map((s) => products.find((p) => p.slug === s)!)
    .filter(Boolean);

  return (
    <Layout>
      <Hero />
      <BrandsSection />
      <CategoriesSection />
      <FeaturedSection products={featuredProducts} />
      <ShopSection />
      <ServiceSection />
      <AboutSection />
      <ContactCTA />
    </Layout>
  );
}

function Hero() {
  return (
    <section className="relative min-h-[92vh] flex items-end overflow-hidden bg-background">
      <img
        src={images.hero}
        alt="Premium elektrische crossmotor"
        className="absolute inset-0 size-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
      <div className="absolute inset-0 grid-bg opacity-20 mask-fade-b" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[40rem] w-[40rem] rounded-full blur-[160px] opacity-20 bg-brand" />

      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[40rem] w-[40rem] rounded-full blur-[160px] opacity-20 bg-brand" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 pb-24 pt-40 w-full">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 backdrop-blur px-3 py-1 text-xs uppercase tracking-[0.2em] text-foreground/70 mb-8 animate-fade-up">
          <span className="size-1.5 rounded-full bg-brand animate-pulse-glow" />
          E-crosser specialist · regio Amsterdam
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-semibold leading-[0.95] tracking-tight text-balance max-w-5xl animate-fade-up">
          De nieuwste generatie{" "}
          <span className="text-brand text-glow-brand">elektrische crossers</span>.
        </h1>

        <p className="mt-8 max-w-2xl text-lg text-foreground/70 leading-relaxed animate-fade-up">
          Van lichte, wendbare modellen tot high-performance machines. Wij testen,
          leveren en onderhouden — direct uit voorraad, met garantie en eigen werkplaats.
        </p>

        <div className="mt-10 flex flex-wrap gap-4 animate-fade-up">
          <Link
            to="/e-crossers"
            className="group inline-flex items-center gap-2 h-14 px-8 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
          >
            Bekijk motoren
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 h-14 px-8 rounded-full border border-border bg-surface/40 backdrop-blur hover:bg-surface/80 transition font-medium"
          >
            Contact opnemen
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl text-sm">
          {[
            { icon: Truck, label: "Bezorging NL · BE · DE" },
            { icon: Shield, label: "Garantie op nieuwe modellen" },
            { icon: Wrench, label: "Eigen werkplaats" },
            { icon: MapPin, label: "Showroom op afspraak" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface/40 backdrop-blur px-4 py-3"
            >
              <Icon className="size-4 text-brand shrink-0" />
              <span className="text-foreground/80">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandsSection() {
  return (
    <section className="py-20 lg:py-28 border-y border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">
              Onze merken
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold">
              Topmerken die wij voeren.
            </h2>
            <p className="mt-3 text-sm text-foreground/60 max-w-md">
              Zorgvuldig geselecteerd en uitvoerig getest. Geleverd met garantie
              en eigen service.
            </p>
          </div>
          <Link
            to="/e-crossers"
            className="text-sm text-foreground/70 hover:text-brand transition"
          >
            Bekijk alle modellen →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-px bg-border rounded-2xl overflow-hidden">
          {brands.map((b) => (
            <div
              key={b.name}
              className="bg-background hover:bg-surface transition-colors p-6 flex items-center justify-center min-h-[100px]"
            >
              <span className="font-display text-lg font-semibold text-foreground/80 hover:text-brand transition">
                {b.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoriesSection() {
  return (
    <section className="py-24 lg:py-32 bg-surface">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
            Categorieën
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Voor elke rijder, het juiste vermogen.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {categories.map((c, idx) => {
            const count = products.filter((p) => p.category === c.id).length;
            const catImg = [brandImage["Sur-Ron"], brandImage["Talaria"], brandImage["Stark"]][idx];
            return (
              <Link
                key={c.id}
                to="/e-crossers"
                search={{ cat: c.id } as never}
                className="group rounded-3xl border border-border bg-background overflow-hidden hover:border-brand/50 transition-all"
              >
                <Placeholder aspect="aspect-[4/3]" src={catImg} alt={c.label} />
                <div className="p-7">
                  <div className="text-xs uppercase tracking-[0.2em] text-foreground/50">
                    {c.power}
                  </div>
                  <h3 className="font-display text-2xl font-semibold mt-2 group-hover:text-brand transition">
                    {c.label}
                  </h3>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-foreground/60">{count} modellen</span>
                    <span className="text-brand font-semibold">Bekijk →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}

function FeaturedSection({ products }: { products: typeof import("@/lib/products").products }) {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-16 flex-wrap gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              Uitgelicht
            </p>
            <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
              Onze meest gekozen modellen.
            </h2>
          </div>
          <Link
            to="/e-crossers"
            className="text-sm text-foreground/70 hover:text-brand transition"
          >
            Alle e-crossers →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ShopSection() {
  const items = [
    {
      to: "/onderdelen" as const,
      title: "Onderdelen",
      desc: "Originele onderdelen voor alle merken die wij voeren.",
      img: images.onderdelen,
    },
    {
      to: "/accessoires" as const,
      title: "Accessoires",
      desc: "Helmen, kleding, beschermers, opladers en upgrades.",
      img: images.accessoires,
    },
    {
      to: "/occasions" as const,
      title: "Occasions",
      desc: "Inruil-, demo- en testmodellen tegen aantrekkelijke prijzen.",
      img: brandImage["E-Ride Pro"],
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-surface border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">Shop</p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Alles voor jouw e-crosser.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {items.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className="group rounded-3xl border border-border bg-background p-8 hover:border-brand/50 transition-all flex flex-col"
            >
              <Placeholder aspect="aspect-[4/3]" src={i.img} alt={i.title} className="mb-6" />
              <h3 className="font-display text-2xl font-semibold group-hover:text-brand transition">
                {i.title}
              </h3>
              <p className="mt-2 text-foreground/60 text-sm flex-1">{i.desc}</p>
              <div className="mt-4 text-sm text-brand font-semibold">Bekijk →</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceSection() {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <Placeholder
            aspect="aspect-[4/5]"
            src={images.workshop}
            alt="EWaves werkplaats"
          />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              Werkplaats & service
            </p>
            <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
              Onderhoud, reparatie en tuning door specialisten.
            </h2>
            <p className="mt-6 text-foreground/70 leading-relaxed max-w-lg">
              Alle nieuwe e-crossers worden geleverd met garantie. In onze eigen
              werkplaats kun je terecht voor onderhoud, reparatie en tuning. Wij
              hebben elk model dat wij verkopen uitgebreid getest.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3 max-w-lg">
              {["Onderhoud", "Reparatie", "Tuning", "Garantie"].map((s) => (
                <li
                  key={s}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-4 text-sm"
                >
                  <span className="size-1.5 rounded-full bg-brand" />
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex gap-3">
              <Link
                to="/werkplaats"
                className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
              >
                Onze werkplaats
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center h-12 px-6 rounded-full border border-border hover:border-brand transition font-medium"
              >
                Afspraak
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section className="py-24 lg:py-32 bg-surface border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
            Over EWaves
          </p>
          <h2 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Dé specialist in elektrische crossmotoren.
          </h2>
          <p className="mt-6 text-foreground/70 leading-relaxed max-w-lg">
            EWaves richt zich volledig op elektrische crossmotoren en offroad
            voertuigen. Eigen showroom, eigen werkplaats en eerlijk advies van
            specialisten die elk model zelf rijden.
          </p>
          <Link
            to="/over-ons"
            className="mt-8 inline-flex items-center gap-2 text-brand font-semibold hover:gap-3 transition-all"
          >
            Lees ons verhaal <ArrowRight className="size-4" />
          </Link>
        </div>
        <Placeholder
          aspect="aspect-[5/4]"
          src={images.showroom}
          alt="EWaves showroom"
        />
      </div>
    </section>
  );
}

function ContactCTA() {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="mx-auto max-w-5xl px-6 lg:px-10 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-brand mb-5">
          Bezoek op afspraak
        </p>
        <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
          Kom je modellen in het echt bekijken.
        </h2>
        <p className="mt-6 text-foreground/70 max-w-2xl mx-auto leading-relaxed">
          Bij serieuze interesse kan er proefgereden worden. Bestellingen zijn ook
          op locatie op te halen. Bezoek is uitsluitend op afspraak.
        </p>
        <div className="mt-10 flex flex-wrap gap-3 justify-center">
          <Link
            to="/contact"
            className="inline-flex items-center h-14 px-8 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
          >
            Plan afspraak
          </Link>
          <a
            href="https://wa.me/31639291034"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center h-14 px-8 rounded-full border border-border hover:border-brand transition font-medium"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
