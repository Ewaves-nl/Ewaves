import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";

export const Route = createFileRoute("/service")({
  head: () => ({
    meta: [
      { title: "Service, garantie & advies — EWaves" },
      {
        name: "description",
        content:
          "Service en garantie staan bij EWaves voorop. Alle nieuwe e-crossers worden geleverd met garantie. Vraag advies over modellen via WhatsApp, telefoon of e-mail.",
      },
    ],
  }),
  component: Service,
});

function Service() {
  return (
    <Layout>
      <PageHeader
        eyebrow="Service & garantie"
        title="Service staat bij ons voorop."
        description="Alle nieuwe e-crossers worden geleverd met garantie. In onze eigen werkplaats kun je terecht voor onderhoud, reparatie en tuning. Wij hebben elk model uitgebreid getest."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 space-y-12">
          <Block
            title="Garantie"
            text="Alle nieuwe modellen die wij verkopen worden geleverd met garantie. Garantieafhandeling verloopt rechtstreeks via onze werkplaats — geen omwegen, snelle communicatie."
          />
          <Block
            title="Advies"
            text="Twijfel je tussen verschillende modellen of weet je niet welke e-crosser bij jou past? Neem gerust contact op via WhatsApp, telefoon of e-mail. Wij helpen je graag verder met persoonlijk advies."
          />
          <Block
            title="Bezorging"
            text="Wij verzorgen snelle en persoonlijke bezorging door heel Nederland, België en Duitsland. Bestellingen worden in overleg ingepland en persoonlijk geleverd — geen standaard pakketdienst."
          />
          <Block
            title="Bezoek op afspraak"
            text="Verschillende modellen zijn op afspraak te bekijken bij onze locatie in Heemstede. Bij serieuze interesse kan er proefgereden worden en kunnen bestellingen direct worden opgehaald."
          />
          <div className="pt-4">
            <Link
              to="/contact"
              className="inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Neem contact op
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

function Block({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-8 lg:p-10">
      <h2 className="font-display text-2xl lg:text-3xl font-semibold">{title}</h2>
      <p className="mt-3 text-foreground/70 leading-relaxed max-w-3xl">{text}</p>
    </div>
  );
}
