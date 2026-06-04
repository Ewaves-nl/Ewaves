import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Stats } from "@/components/site/Stats";
import { Brands } from "@/components/site/Brands";
import { Bestsellers } from "@/components/site/Bestsellers";
import { Finder } from "@/components/site/Finder";
import { Compare } from "@/components/site/Compare";
import { Testimonials } from "@/components/site/Testimonials";
import { Service } from "@/components/site/Service";
import { Community } from "@/components/site/Community";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EWaves — Premium elektrische crossmotoren | Sur-Ron, Talaria, E-Ride Pro" },
      {
        name: "description",
        content:
          "Dé Nederlandse specialist in premium elektrische crossmotoren. Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, Altis en 79Bike. Direct uit voorraad leverbaar.",
      },
      { property: "og:title", content: "EWaves — De toekomst van elektrisch rijden" },
      {
        property: "og:description",
        content:
          "Premium elektrische crossmotoren, direct uit voorraad. Sur-Ron · Talaria · E-Ride Pro · Altis · 79Bike.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="bg-background text-foreground antialiased">
      <Nav />
      <Hero />
      <Stats />
      <Brands />
      <Bestsellers />
      <Finder />
      <Compare />
      <Testimonials />
      <Service />
      <Community />
      <Footer />
    </main>
  );
}
