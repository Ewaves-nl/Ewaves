import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import workshopImg from "@/assets/workshop.jpg";

export const Route = createFileRoute("/werkplaats")({
  head: () => ({
    meta: [
      { title: "Werkplaats — EWaves" },
      {
        name: "description",
        content:
          "EWaves heeft een eigen werkplaats voor onderhoud, reparatie en tuning van elektrische crossmotoren.",
      },
    ],
  }),
  component: Werkplaats,
});

function Werkplaats() {
  const services = [
    { title: "Onderhoud", desc: "Periodiek onderhoud volgens specificatie van het merk." },
    { title: "Reparatie", desc: "Diagnose en reparatie van elektrische en mechanische storingen." },
    { title: "Tuning", desc: "Performance upgrades en setup naar jouw rijstijl." },
    { title: "Garantie", desc: "Garantieafhandeling voor alle bij ons gekochte nieuwe modellen." },
  ];
  return (
    <Layout>
      <PageHeader
        eyebrow="Werkplaats"
        title="Eigen werkplaats voor jouw e-crosser."
        description="In onze werkplaats werken specialisten met jarenlange ervaring in tweewielers. Van klein onderhoud tot complete tuning."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <Placeholder aspect="aspect-[4/5]" src={workshopImg} alt="Werkplaats" />
          <div>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold leading-tight">
              Service zoals het hoort.
            </h2>
            <p className="mt-5 text-foreground/70 leading-relaxed">
              Wij combineren technische kennis uit 6+ jaar tweewielerervaring met
              specialisatie in elektrische aandrijflijnen. Snelle doorlooptijden,
              eerlijk advies, scherpe prijzen.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <div
                  key={s.title}
                  className="rounded-2xl border border-border bg-surface p-5"
                >
                  <div className="font-display text-lg font-semibold">{s.title}</div>
                  <p className="mt-1 text-sm text-foreground/60">{s.desc}</p>
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="mt-8 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Maak een afspraak
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
