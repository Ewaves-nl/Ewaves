import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Placeholder } from "@/components/site/Placeholder";
import blogImg from "@/assets/workshop.jpg";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "EWaves Blog & Nieuws" },
      {
        name: "description",
        content:
          "Tests, reviews en ervaringen van het EWaves team met de nieuwste elektrische crossmotoren.",
      },
    ],
  }),
  component: Blog,
});

// Echte artikelen van ewaves.nl
const posts = [
  {
    title: "Onze ervaring met de Sur-Ron Ultra Bee HP 2025",
    excerpt:
      "Sinds vandaag hebben wij de nieuwe Sur-Ron Ultra Bee HP 2025 aan ons assortiment toegevoegd. Natuurlijk konden we het niet laten om deze direct uitgebreid te testen.",
  },
  {
    title: "Altis Sigma — E-crosser review (98V 23kW)",
    excerpt:
      "Een model dat op het eerste gezicht kleiner oogt dan hij daadwerkelijk is. Het gewicht en de bouw zijn duidelijk anders dan bijvoorbeeld een Surron — dit is een serieuzere machine.",
  },
  {
    title: "Surron kopen in Nederland — dit is gewoon mogelijk",
    excerpt:
      "Waar veel mensen denken dat het lastig of niet toegestaan is, zien wij juist dat de vraag de afgelopen jaren alleen maar is gegroeid.",
  },
  {
    title: "Ventus One Plus V1 — 28 kW in Nederland",
    excerpt:
      "Ventus positioneert zich duidelijk in het hogere segment en dat zie je terug in de specificaties en afwerking.",
  },
  {
    title: "E-Ride Pro SR — 6 maanden later",
    excerpt:
      "De flagship van E-Ride en het snelste model binnen de line-up. Na 6 maanden rijden draait alles om power.",
  },
  {
    title: "79Bike Falcon Pro — 3 maanden test ervaring",
    excerpt:
      "We hebben de Falcon Pro intensief gereden, zowel op straat als offroad. Een goed beeld van prestaties, betrouwbaarheid en dagelijks gebruik.",
  },
];

function Blog() {
  return (
    <Layout>
      <PageHeader
        eyebrow="Blog & nieuws"
        title="Tests, reviews en updates."
        description="Wij rijden elk model dat wij verkopen. Hier delen wij onze eerlijke ervaringen en de laatste updates uit onze werkplaats."
      />
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p) => (
              <Link
                key={p.title}
                to="/contact"
                className="group rounded-3xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition flex flex-col"
              >
                <Placeholder aspect="aspect-[16/10]" src={blogImg} alt="Artikel" />
                <div className="p-7 flex-1 flex flex-col">
                  <h2 className="font-display text-xl font-semibold group-hover:text-brand transition">
                    {p.title}
                  </h2>
                  <p className="mt-3 text-sm text-foreground/60 leading-relaxed flex-1">
                    {p.excerpt}
                  </p>
                  <div className="mt-5 text-sm text-brand font-semibold">Lees meer →</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
