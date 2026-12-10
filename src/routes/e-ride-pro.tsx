import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";

const EYEBROW = "Officieel E-Ride Pro-dealer in Nederland";

const FAQS: BrandFaq[] = [
  { q: "Welke E-Ride Pro modellen verkoopt EWaves?", a: "De E-Ride Pro 2.0 SE, 3.0, 4.0, SR en de Mini R. Bekijk hierboven welke modellen op dit moment leverbaar zijn." },
  { q: "Mag een E-Ride Pro op de openbare weg?", a: "Ja, als hij een kenteken heeft. De 2.0 SE is leverbaar als L1e (brommer, 45 km/u); de 3.0, 4.0 en SR als L1e of L3e (motor). De Mini R is alleen voor offroad gebruik." },
  { q: "Welk rijbewijs heb ik nodig voor een E-Ride Pro?", a: "Voor een L1e-uitvoering een bromfietsrijbewijs (AM), vanaf 16 jaar. Voor een L3e-uitvoering een motorrijbewijs; welke categorie hangt af van de registratie op het kentekenbewijs." },
  { q: "Wat kost een kenteken via EWaves?", a: "Kies je op de productpagina voor \"Mét kenteken\", dan regelen wij kenteken en registratie voor € 149,99. Dat bedrag zie je direct in de prijs terug." },
  { q: "Hoeveel vermogen heeft een E-Ride Pro?", a: "Van 8 kW piek (Mini R) en 10 kW (2.0 SE) via 15,8 kW (3.0) en 18 kW (4.0) tot 25 kW piekvermogen voor de SR." },
  { q: "Wat is het bereik van een E-Ride Pro?", a: "De fabrikant geeft voor de 3.0, 4.0 en SR ongeveer 100 km op bij een constante 40 km/u. In de praktijk hangt het bereik af van rijstijl, gewicht, snelheid, temperatuur en ondergrond." },
  { q: "Hoe lang duurt het opladen?", a: "Volgens fabrieksopgave ongeveer 3,5 uur van 20 naar 90% voor de 3.0, 4.0 en SR. De accu is uitneembaar, zodat je hem binnen kunt opladen." },
  { q: "Kan ik een E-Ride Pro proefrijden?", a: "Ja, in onze showroom in Heemstede. Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier." },
];

const MODELS = [
  ["Mini R", "8 kW", "72V 30Ah · 2.100 Wh", "53,5 kg", "Offroad"],
  ["2.0 SE", "10 kW", "72V 40Ah · 2.880 Wh", "65 kg", "L1e"],
  ["3.0", "15,8 kW", "72V 50Ah · 3.600 Wh", "76 kg", "L1e of L3e"],
  ["4.0", "18 kW", "72V 50Ah · 3.600 Wh", "73 kg", "L1e of L3e"],
  ["SR", "25 kW", "72V 50Ah · 3.600 Wh", "83 kg", "L1e of L3e"],
];

const BLOGS: Array<[string, string]> = [
  ["e-ride-pro-kopen-nederland", "Waar let je op bij het kopen van een E-Ride Pro?"],
  ["e-ride-pro-modellen-vergeleken", "E-Ride Pro 2.0 SE vs 3.0 vs 4.0 vs SR: verschillen"],
  ["e-ride-pro-sr-specificaties", "E-Ride Pro SR: specificaties"],
  ["e-ride-pro-4-0-vs-3-0", "E-Ride Pro 4.0 vs 3.0"],
  ["e-ride-pro-3-0-specificaties", "E-Ride Pro 3.0"],
  ["e-ride-pro-2-0-se-straatlegaal", "E-Ride Pro 2.0 SE"],
  ["e-ride-pro-mini-r-pitbike", "E-Ride Pro Mini R"],
  ["e-ride-pro-kenteken-l1e-l3e-rijbewijs", "Kenteken: L1e of L3e"],
  ["e-ride-pro-waar-mag-je-rijden", "Waar mag je rijden?"],
  ["e-ride-pro-accu-opladen-bereik-opslaan", "Accu: opladen en opslaan"],
];

export const Route = createFileRoute("/e-ride-pro")({
  loader: () => loadBrandHubData("E-Ride Pro"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "e-ride-pro",
    title: "E-Ride Pro kopen | officieel dealer | EWaves",
    desc: "Officieel E-Ride Pro-dealer in Nederland: 2.0 SE, 3.0, 4.0, SR en Mini R, uit voorraad of op bestelling. Met L1e- of L3e-kenteken en eigen werkplaats.",
    breadcrumbName: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: ERidePage,
});

function ERidePage() {
  return (
    <BrandHub
      brand="E-Ride Pro"
      showBlogLinks={false}
      eyebrow={EYEBROW}
      title="E-Ride Pro kopen — met kenteken"
      tagline="Elektrische crossmotoren met kenteken."
      intro="E-Ride Pro (E RIDE PRO) is een merk van elektrische crossmotoren, van de compacte Mini R tot het 25 kW-vlaggenschip SR. Bij EWaves koop je ze met L1e- of L3e-kenteken, met garantie en service vanuit onze eigen werkplaats in Heemstede."
      highlights={[
        { icon: "battery", label: "Accu", value: "72V · 2.100–3.600 Wh" },
        { icon: "gauge", label: "Vermogen", value: "8 tot 25 kW piek" },
        { icon: "shield", label: "Homologatie", value: "L1e / L3e / offroad" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE in overleg" },
        { icon: "map", label: "Showroom", value: "Heemstede · op afspraak" },
      ]}
      bullets={[
        "Vijf modellen: Mini R, 2.0 SE, 3.0, 4.0 en SR",
        "Van 8 kW (Mini R) tot 25 kW piekvermogen (SR)",
        "Uitneembare 72V-accu's van 2.100 tot 3.600 Wh",
        "Leverbaar met L1e- (brommer) of L3e-kenteken (motor); Mini R is offroad",
        "Kenteken en registratie via EWaves voor € 149,99",
        "Service en onderdelen via onze eigen werkplaats",
      ]}
      about={
        <>
          <p>
            <strong>E-Ride Pro</strong> heeft een duidelijke opbouw: hoe hoger het modelnummer, hoe meer vermogen. De <strong>Mini R</strong> is een compacte offroad-pitbike met 14"/12" wielen voor jongere en kleinere rijders. De <strong>2.0 SE</strong> is de lichte instapper met brommerkenteken (65 kg, 10 kW piek).
          </p>
          <p>
            De <strong>3.0</strong> en <strong>4.0</strong> delen een 72V 50Ah accu van 3.600 Wh; de 4.0 heeft 18 kW piekvermogen, een achteruitrijfunctie en regeneratief remmen. De <strong>SR</strong> is het vlaggenschip met tot 25 kW piekvermogen en volledig verstelbare FASTACE-vering.
          </p>
          <p>
            Kies je op de productpagina voor "Mét kenteken", dan regelen wij kenteken en registratie. Zo rijd je je E-Ride Pro direct legaal de weg op.
          </p>
        </>
      }
      extendedSections={
        <>
          <h2>E-Ride Pro modellen vergeleken</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Model", "Piekvermogen", "Accu", "Gewicht incl. accu", "Kenteken"].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {MODELS.map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    {row.map((c, i) => <td key={i} className="py-2 pr-4">{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-foreground/60">Specificaties volgens fabrieksopgave. Bereik in de praktijk hangt af van rijstijl, gewicht, snelheid, temperatuur en ondergrond.</p>

          <h2>Met kenteken: L1e of L3e</h2>
          <p>Een L1e-uitvoering is een brommer: begrensd op 45 km/u, bromfietsrijbewijs (AM) vanaf 16 jaar, bromfietshelm, gele kentekenplaat en WA-verzekering. Een L3e-uitvoering is een motor; daarvoor heb je een motorrijbewijs nodig. De Mini R is alleen voor offroad gebruik.</p>

          <h2>Meer lezen over E-Ride Pro</h2>
          <ul>
            {BLOGS.map(([slug, label]) => (
              <li key={slug}><Link to="/blog/$slug" params={{ slug }} className="text-brand hover:underline">{label}</Link></li>
            ))}
          </ul>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { label: "E-Ride Pro vs Talaria", to: "/vergelijken/talaria-vs-e-ride-pro" },
        { label: "E-Ride Pro vs Sur-Ron", to: "/vergelijken/sur-ron-vs-e-ride-pro" },
        { label: "Beste elektrische crossmotor 2027", to: "/vergelijken" },
        { label: "Waar let je op bij het kopen van een E-Ride Pro?", to: "/blog/e-ride-pro-kopen-nederland" },
        { label: "Kenteken: L1e of L3e", to: "/blog/e-ride-pro-kenteken-l1e-l3e-rijbewijs" },
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats", to: "/werkplaats" },
        { label: "Onze blog", to: "/blog" },
      ]}
    />
  );
}
