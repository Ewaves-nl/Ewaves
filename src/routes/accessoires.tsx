import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import accImg from "@/assets/accessoires.jpg";

export const Route = createFileRoute("/accessoires")({
  head: () => ({
    meta: [
      { title: "Accessoires — EWaves" },
      {
        name: "description",
        content:
          "Helmen, kleding, beschermers, opladers en performance upgrades voor jouw e-crosser.",
      },
    ],
  }),
  component: Accessoires,
});

function Accessoires() {
  const cats = [
    "Helmen",
    "Beschermers",
    "Kleding",
    "Handschoenen",
    "Opladers",
    "Upgrades",
    "Sloten & beveiliging",
    "Onderhoud & tools",
  ];
  return (
    <Layout>
      <PageHeader
        eyebrow="Accessoires"
        title="Alles om je rit compleet te maken."
        description="Van helm tot oplader. Wij voeren accessoires die wij zelf gebruiken en aanbevelen."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cats.map((c) => (
              <Link
                key={c}
                to="/contact"
                className="group rounded-2xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition"
              >
                <Placeholder aspect="aspect-square" src={accImg} alt={c} />
                <div className="p-5">
                  <div className="font-display text-lg font-semibold group-hover:text-brand transition">
                    {c}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
