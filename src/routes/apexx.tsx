import { createFileRoute } from "@tanstack/react-router";
import { BrandHub, brandHubHead, loadBrandHubData, type BrandFaq } from "@/components/site/BrandHub";

const EYEBROW = "Officieel Apexx-dealer in Nederland";

const FAQS: BrandFaq[] = [
  { q: "Wat is de Apexx Maverick?", a: "Een elektrische crossmotor van het Britse merk Apexx, met 7,5 kW piekvermogen, een Samsung 72V 25Ah accu en Fast Ace-vering. Hij weegt 63 kg." },
  { q: "Mag de Apexx Maverick op de openbare weg?", a: "Nee. De Maverick heeft geen kenteken en is bedoeld voor offroad gebruik, zoals op een crossbaan of afgesloten privéterrein." },
  { q: "Hoe snel is de Apexx Maverick?", a: "Volgens de fabrikant haalt de Maverick een topsnelheid van meer dan 60 mph, ongeveer 96 km/u." },
  { q: "Welke wielmaten heeft de Maverick?", a: 'Apexx levert de Maverick in 17"/14" en 14"/12". EWaves voert de 17"/14" met banden 70/100-17 voor en 90/100-14 achter.' },
  { q: "Kan ik de Apexx Maverick proefrijden?", a: "Ja, in onze showroom in Heemstede. Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier." },
];

const SPECIFICATIONS = [
  ["Piekvermogen", "7.500 W"],
  ["Controller", "72V 100A"],
  ["Accu", "Samsung 72V 25Ah"],
  ["Topsnelheid (fabrieksopgave)", "60+ mph (ca. 96 km/u)"],
  ["Gewicht", "63 kg"],
  ["Max. belasting", "280 lbs (ca. 127 kg)"],
  ["Banden", "70/100-17 voor, 90/100-14 achter"],
  ["Vering", "Fast Ace voor en achter"],
  ["Stahoogte", '32" (ca. 81 cm)'],
  ["Bodemvrijheid", '11" (ca. 28 cm)'],
  ["Stuurbreedte", "72 cm"],
];

export const Route = createFileRoute("/apexx")({
  loader: () => loadBrandHubData("Apexx"),
  head: ({ loaderData }) => brandHubHead({
    products: loaderData?.productList,
    slug: "apexx",
    title: "Apexx Maverick kopen — elektrische crossmotor | EWaves",
    desc: "Officieel Apexx-dealer in Nederland. Apexx Maverick met 7,5 kW piek, Samsung 72V 25Ah accu en Fast Ace-vering, uit voorraad of op bestelling.",
    breadcrumbName: "Apexx",
    faqs: FAQS,
  }),
  component: ApexxPage,
});

function ApexxPage() {
  return (
    <BrandHub
      brand="Apexx"
      showPromotionalClaims={false}
      eyebrow={EYEBROW}
      title="Apexx Maverick kopen"
      tagline="De Maverick e-crosser."
      intro="Apexx is een Brits merk dat zijn elektrische crossmotoren in het Verenigd Koninkrijk ontwerpt en test. De Maverick is een lichte offroad e-crosser van 63 kg met 7,5 kW piekvermogen en een Samsung 72V-accu."
      highlights={[
        { icon: "battery", label: "Accu", value: "Samsung 72V 25Ah" },
        { icon: "gauge", label: "Vermogen", value: "7,5 kW piek" },
        { icon: "shield", label: "Gebruik", value: "Offroad" },
        { icon: "wrench", label: "Service", value: "Eigen werkplaats" },
        { icon: "truck", label: "Levering", value: "NL · BE · DE in overleg" },
        { icon: "map", label: "Showroom", value: "Heemstede · op afspraak" },
      ]}
      bullets={[
        'Maverick 17"/14": 7.500 W piekvermogen',
        "Samsung 72V 25Ah accu, 72V 100A controller",
        "Fast Ace-vering voor en achter",
        '63 kg, stahoogte 32" (ca. 81 cm)',
        "Topsnelheid volgens fabrikant 60+ mph (ca. 96 km/u)",
        "Offroad-model: crossbaan of afgesloten privéterrein",
      ]}
      about={<p>De <strong>Apexx Maverick</strong> is er in twee wielmaten: 17"/14" en 14"/12". Bij EWaves voeren we de <strong>Maverick 17"/14"</strong> met banden 70/100-17 voor en 90/100-14 achter, een zware 420-ketting en 11" (ca. 28 cm) bodemvrijheid. De Maverick heeft geen kenteken en is bedoeld voor offroad gebruik.</p>}
      extendedSections={
        <>
          <h2>Specificaties Apexx Maverick 17"/14"</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Specificatie", "Waarde"].map((heading) => <th key={heading} className="py-2 pr-4 font-semibold">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {SPECIFICATIONS.map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    {row.map((cell, i) => <td key={i} className="py-2 pr-4">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-foreground/60">Specificaties volgens fabrieksopgave (apexx-europe.com).</p>
        </>
      }
      faqs={FAQS}
      relatedLinks={[
        { label: "Alle e-crossers", to: "/e-crossers" },
        { label: "Werkplaats", to: "/werkplaats" },
        { label: "Onze blog", to: "/blog" },
        { label: "Contact", to: "/contact" },
      ]}
    />
  );
}