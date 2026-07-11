import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import altisSigma from "@/assets/altis-sigma-showroom.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";

const showroomVideos = [altisSigma.url, talariaKomodo.url, talariaSting.url, bike79Falcon.url];

function VideoGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {showroomVideos.map((src) => (
        <video
          key={src}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          className="w-full aspect-[9/16] rounded-2xl object-cover bg-surface border border-border"
        />
      ))}
    </div>
  );
}


export const Route = createFileRoute("/over-ons")({
  head: () => {
    const url = "https://ewaves.nl/over-ons";
    const TITLE = "Over EWaves — #1 dealer in elektrische crossmotoren Nederland";
    const DESC = "EWaves is dé Nederlandse specialist in elektrische crossmotoren en offroad voertuigen. Eigen showroom, werkplaats en service in Heemstede. Sur-Ron, Talaria, E-Ride Pro en meer.";
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Over EWaves",
          url,
          description: DESC,
          mainEntity: { "@id": "https://ewaves.nl/#organization" },
        }),
      }],
    };
  },
  component: OverOns,
});

function OverOns() {
  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-24">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Over ons" }]} />
      </div>
      <PageHeader
        eyebrow="Over ons"
        title="Dé specialist in elektrische crossmotoren."
        description="EWaves staat voor moderne elektrische mobiliteit. Vakmanschap, techniek en persoonlijke service onder één dak."
      />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <VideoGrid />
          <div className="space-y-6 text-foreground/80 leading-relaxed">
            <p>
              EWaves is volledig gericht op elektrische crossmotoren en offroad
              voertuigen. Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis — de
              modellen die we verkopen rijden we zelf.
            </p>
            <p>
              In onze showroom en werkplaats in Heemstede combineren we eerlijk
              advies met technische kennis en snelle service.
            </p>
            <p className="text-foreground">
              Stiller, slimmer en sneller — elektrisch rijden zoals het hoort.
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
