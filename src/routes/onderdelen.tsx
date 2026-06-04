import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import partsImg from "@/assets/onderdelen.jpg";

export const Route = createFileRoute("/onderdelen")({
  head: () => ({
    meta: [
      { title: "Onderdelen — EWaves" },
      {
        name: "description",
        content:
          "Originele onderdelen voor elektrische crossmotoren van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en meer.",
      },
    ],
  }),
  component: Onderdelen,
});

function Onderdelen() {
  const groups = [
    "Accu's & laders",
    "Motoren & controllers",
    "Remmen",
    "Vering & dempers",
    "Wielen & banden",
    "Frame & kuipdelen",
    "Stuur & hendels",
    "Elektronica & bekabeling",
  ];
  return (
    <Layout>
      <PageHeader
        eyebrow="Onderdelen"
        title="Originele onderdelen, direct leverbaar."
        description="Voor alle merken die wij voeren. Bestel online of vraag advies — wij helpen je het juiste onderdeel kiezen."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {groups.map((g) => (
              <Link
                key={g}
                to="/contact"
                className="group rounded-2xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition"
              >
                <Placeholder aspect="aspect-[4/3]" src={partsImg} alt={g} />
                <div className="p-5">
                  <div className="font-display text-lg font-semibold group-hover:text-brand transition">
                    {g}
                  </div>
                  <div className="mt-1 text-xs text-foreground/50">Bekijk assortiment →</div>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-12 text-sm text-foreground/60 text-center">
            Specifiek onderdeel nodig? <Link to="/contact" className="text-brand">Neem contact op</Link>.
          </p>
        </div>
      </section>
    </Layout>
  );
}
