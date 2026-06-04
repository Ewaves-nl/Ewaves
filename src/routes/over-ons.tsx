import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import showroomImg from "@/assets/showroom.jpg";

export const Route = createFileRoute("/over-ons")({
  head: () => ({
    meta: [
      { title: "Over EWaves — onderdeel van LB2Wielers" },
      {
        name: "description",
        content:
          "EWaves is het e-gedeelte van LB2Wielers. Met meer dan 6 jaar ervaring in scooters, motoren en alles op twee wielen, richten wij ons volledig op elektrische mobiliteit.",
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
        title="Het e-gedeelte van LB2Wielers."
        description="Vakmanschap, techniek en persoonlijke service. EWaves combineert moderne elektrische mobiliteit met de ervaring en passie van LB2Wielers."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <Placeholder aspect="aspect-[4/5]" src={showroomImg} alt="Showroom" />
          <div className="space-y-6 text-foreground/80 leading-relaxed">
            <p>
              EWaves is onderdeel van LB2Wielers, onze traditionele tweewielerzaak met
              meer dan 6 jaar ervaring in scooters, motoren en alles op twee wielen.
              Vakmanschap, techniek en persoonlijke service staan bij ons centraal.
            </p>
            <p>
              Met EWaves richten we ons volledig op het elektrische gedeelte van
              mobiliteit. Door onze jarenlange ervaring in de tweewielerbranche
              combineren we betrouwbare service en technische kennis met de nieuwste
              elektrische ontwikkelingen.
            </p>
            <p className="text-foreground">
              EWaves staat voor moderne elektrische mobiliteit, ondersteund door de
              ervaring en passie van LB2Wielers.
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
