import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import showroomImg from "@/assets/showroom.jpg";

export const Route = createFileRoute("/over-ons")({
  head: () => ({
    meta: [
      { title: "Over EWaves — specialist in elektrische crossmotoren" },
      {
        name: "description",
        content:
          "EWaves is dé Nederlandse specialist in elektrische crossmotoren en offroad voertuigen. Eigen showroom, werkplaats en service in Heemstede.",
      },
    ],
  }),
  component: OverOns,
});

function OverOns() {
  return (
    <Layout>
      <PageHeader
        eyebrow="Over ons"
        title="Dé specialist in elektrische crossmotoren."
        description="EWaves staat voor moderne elektrische mobiliteit. Vakmanschap, techniek en persoonlijke service onder één dak."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <Placeholder aspect="aspect-[4/5]" src={showroomImg} alt="Showroom" />
          <div className="space-y-6 text-foreground/80 leading-relaxed">
            <p>
              EWaves is een Nederlandse specialist die zich volledig richt op
              elektrische crossmotoren en offroad voertuigen. Van Sur-Ron tot
              Talaria, van E-Ride Pro tot 79Bike — wij kennen elk model dat we
              verkopen en rijden ze zelf.
            </p>
            <p>
              In onze showroom en werkplaats in Heemstede combineren we eerlijk
              advies met technische kennis en snelle service. Geen verkooppraat,
              wel échte ervaring — zodat jij met vertrouwen op het juiste model
              stapt.
            </p>
            <p className="text-foreground">
              EWaves staat voor moderne elektrische mobiliteit: stiller, slimmer
              en sneller dan ooit.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-surface border-y border-border">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <h2 className="font-display text-3xl lg:text-4xl font-semibold mb-10">
            Wat ons onderscheidt
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                t: "Eigen werkplaats",
                d: "Onderhoud, reparatie en tuning onder één dak. Snelle doorlooptijden.",
              },
              {
                t: "Uitvoerig getest",
                d: "Wij rijden elk model dat wij verkopen. Eerlijk advies op basis van eigen ervaring.",
              },
              {
                t: "Persoonlijke bezorging",
                d: "Geen pakketdienst, wel persoonlijke levering door heel NL, BE en DE.",
              },
            ].map((b) => (
              <div key={b.t} className="rounded-2xl border border-border bg-background p-7">
                <div className="font-display text-xl font-semibold">{b.t}</div>
                <p className="mt-2 text-sm text-foreground/60 leading-relaxed">{b.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <Link
              to="/contact"
              className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Kom langs op afspraak
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
