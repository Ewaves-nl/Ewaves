import { createFileRoute, Link } from "@tanstack/react-router";
import { videoObjects } from "@/lib/video-schema";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { SectionHead } from "@/components/site/EcSection";
import { ArrowUpRight, MessageCircle, Truck, Wrench } from "lucide-react";
import { DEALER_LINE, NAP, ON_REQUEST_LINE, SHOWROOM_LINE } from "@/lib/business-facts";
import { DealerBrands, LocationSection, ServiceList, VisitSteps } from "@/components/site/LocalInfo";
import altisSigma from "@/assets/altis-sigma-showroom.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";
import { videoPoster } from "@/lib/video-posters";

const showroomVideos = [altisSigma.url, talariaKomodo.url, talariaSting.url, bike79Falcon.url];

function VideoGrid() {
  return (
    <div className="ec-video-grid">
      {showroomVideos.map((src) => (
        <video
          key={src}
          src={src}
          poster={videoPoster(src)}
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
        />
      ))}
    </div>
  );
}


export const Route = createFileRoute("/over-ons")({
  head: () => {
    const url = "https://ewaves.nl/over-ons";
    const TITLE = "Over EWaves — e-crosser dealer in Heemstede";
    const DESC = `${DEALER_LINE}. ${SHOWROOM_LINE} Lees wie we zijn.`;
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
          isPartOf: { "@id": "https://ewaves.nl/#website" },
          video: videoObjects(showroomVideos),
          description: `${DEALER_LINE}. ${ON_REQUEST_LINE} ${SHOWROOM_LINE}`,
          mainEntity: {
            "@id": "https://ewaves.nl/#organization",
            name: NAP.name,
            telephone: NAP.phoneTel,
            email: NAP.email,
            address: { "@type": "PostalAddress", streetAddress: NAP.street, postalCode: NAP.postalCode, addressLocality: NAP.city, addressRegion: "Noord-Holland", addressCountry: "NL" },
          },
        }),
      }],
    };
  },
  component: OverOns,
});

function OverOns() {
  const points = [
    { icon: Wrench, t: "Eigen werkplaats", d: "Onderhoud, reparatie en tuning onder één dak. Snelle doorlooptijden." },
    { icon: MessageCircle, t: "Eerlijk advies", d: "Eerlijk advies over de merken die wij verkopen." },
    { icon: Truck, t: "Persoonlijke bezorging", d: "Geen pakketdienst, wel persoonlijke levering door heel NL, BE en DE — in overleg, kosten op aanvraag." },
  ];
  return (
    <Layout>
      <div className="ewaves-theme ec-overview">
        <EcPageHero
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Over ons" }]}
          eyebrow="Over ons"
          title="Over EWaves — e-crosser specialist in Heemstede"
          accent="e-crosser specialist"
          tagline="Specialist in elektrische crossmotoren."
          intro="EWaves staat voor moderne elektrische mobiliteit. Vakmanschap, techniek en persoonlijke service onder één dak."
        />
        <section className="ec-section">
          <div className="ec-container ec-split">
            <VideoGrid />
            <div>
              <SectionHead eyebrow="Showroom & werkplaats · Heemstede" title="Wie is EWaves?" accent="EWaves" />
              <p className="ec-lead -mt-4">
                EWaves is volledig gericht op elektrische crossmotoren en offroad
                voertuigen. De modellen die we verkopen rijden we zelf.
              </p>
              <p className="ec-lead ec-local">
                <DealerBrands />
              </p>
              <p className="ec-lead">
                In onze showroom en werkplaats in Heemstede combineren we eerlijk
                advies met technische kennis en snelle service. Showroom en
                werkplaats zijn uitsluitend op afspraak open.
              </p>
              <p className="ec-lead is-strong">
                Stiller, slimmer en sneller — elektrisch rijden zoals het hoort.
              </p>
            </div>
          </div>
        </section>

        <section className="ec-section is-band">
          <div className="ec-container">
            <SectionHead eyebrow="Waarom EWaves" title="Wat ons onderscheidt" accent="onderscheidt" />
            <div className="ec-card-grid cols-3">
              {points.map(({ icon: Icon, t, d }) => (
                <div key={t} className="ec-panel">
                  <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ec-section ec-local">
          <div className="ec-container">
            <SectionHead eyebrow="Wat we doen" title="Alles voor je e-crosser onder één dak." accent="één dak" intro="Van de aankoop tot het onderhoud: bij EWaves regel je het op één plek in Heemstede." />
            <ServiceList />
          </div>
        </section>

        <LocationSection eyebrow="Waar we zitten" title="Gevestigd in Heemstede." />

        <section className="ec-section is-band ec-local">
          <div className="ec-container">
            <SectionHead eyebrow="Afspraak & proefrit" title="Langskomen gaat op afspraak." accent="op afspraak" intro="Er zijn geen vaste openingstijden. Zo plan je een bezoek aan de showroom of werkplaats." />
            <VisitSteps />
            <div className="ec-panel-actions">
              <Link to="/contact" className="ec-action">
                <span>Kom langs op afspraak <ArrowUpRight aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
