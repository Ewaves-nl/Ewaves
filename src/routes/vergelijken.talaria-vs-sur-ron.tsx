import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement no longer holds, update the text.
const KOMODO = "talaria-komodo";
const ULTRA = "surron-ultra-bee-hp-2025";
const MX5 = "talaria-sting-mx5";
const HYPER = "sur-ron-hyper-bee";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Wat is krachtiger: Talaria of Sur-Ron?", a: `In het topsegment de Talaria Komodo: ${s.spec(KOMODO, "power")} tegen ${s.spec(ULTRA, "power")} voor de Sur-Ron Ultra Bee HP 2025 (maximaal vermogen volgens fabrieksopgave).` },
  { q: "Welke heeft de grootste accu?", a: `De Komodo heeft ${s.spec(KOMODO, "battery")}, de Ultra Bee HP 2025 ${s.spec(ULTRA, "battery")}. De Komodo werkt met een hogere spanning, de Ultra Bee HP met meer ampère-uren.` },
  { q: "Welke is lichter?", a: `De Sur-Ron Ultra Bee HP 2025 weegt ${s.spec(ULTRA, "weight")}, de Talaria Komodo ${s.spec(KOMODO, "weight")}.` },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron. Voor Sur-Ron is het aanbod aan upgrade-onderdelen het grootst; voor Talaria groeit het, maar is het kleiner." },
  { q: "Welke kan op kenteken?", a: `Beide topmodellen zijn leverbaar met ${s.spec(KOMODO, "plate")}-kenteken (motorfiets, motorrijbewijs). De Talaria Sting MX5 is leverbaar met ${s.spec(MX5, "plate")}-kenteken. De Sur-Ron Hyper Bee is offroad, zonder kenteken.` },
  { q: "Welke kies ik als beginner?", a: `Voor jonge of beginnende rijders op eigen terrein is de Sur-Ron Hyper Bee (${s.spec(HYPER, "power")}, ${s.spec(HYPER, "weight")}) het lichtste instapmodel in ons aanbod. Wil je de weg op met kenteken, kijk dan naar de Talaria Sting MX5.` },
];

export const Route = createFileRoute("/vergelijken/talaria-vs-sur-ron")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/talaria-vs-sur-ron",
    title: "Talaria vs Sur-Ron: Komodo of Ultra Bee HP? | EWaves",
    desc: "Talaria vs Sur-Ron eerlijk vergeleken: Komodo tegen Ultra Bee HP 2025 en Sting MX5 tegen Hyper Bee. Vermogen, accu, gewicht, kenteken en prijs.",
    leftBrand: "Talaria",
    rightBrand: "Sur-Ron",
    faqs,
    products: loaderData?.products,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Talaria vs Sur-Ron: eerlijke vergelijking"
      intro="Twee bekende e-crossermerken. We zetten de modellen uit ons aanbod naast elkaar, met de specificaties van de productpagina's."
      leftBrand="Talaria"
      rightBrand="Sur-Ron"
      pairs={[
        { left: KOMODO, right: ULTRA, title: "Topmodellen met L3e-kenteken: Talaria Komodo vs Sur-Ron Ultra Bee HP 2025" },
        { left: MX5, right: HYPER, title: "Lichtere klasse: Talaria Sting MX5 vs Sur-Ron Hyper Bee" },
      ]}
      extraRows={[
        { label: "Aftermarket", left: "Groeiend", right: "Zeer ruim" },
      ]}
      intro2={(s) => (
        <>
          <p>
            In het topsegment staan de Talaria Komodo en de Sur-Ron Ultra Bee HP 2025 tegenover elkaar. De Komodo heeft het meeste vermogen ({s.spec(KOMODO, "power")} tegen {s.spec(ULTRA, "power")}) en is de voordeligste van de twee ({s.spec(KOMODO, "price")} tegen {s.spec(ULTRA, "price")}). De Ultra Bee HP is lichter ({s.spec(ULTRA, "weight")} tegen {s.spec(KOMODO, "weight")}) en heeft de grootste aftermarket.
          </p>
          <p>
            In de lichtere klasse zijn de verschillen groter. De Talaria Sting MX5 ({s.spec(MX5, "power")}, {s.spec(MX5, "plate")}-kenteken) is een volwaardige e-crosser voor de weg. De Sur-Ron Hyper Bee ({s.spec(HYPER, "power")}, {s.spec(HYPER, "weight")}) is een licht offroad-instapmodel, vooral voor jonge en beginnende rijders.
          </p>
        </>
      )}
      whoLeft={[
        "Je wilt het meeste vermogen voor je geld (Komodo)",
        "Je wilt een L1e-e-crosser met veel vermogen (Sting MX5)",
        "Je rijdt vooral zwaar offroad terrein",
        "Uitgebreide aftermarket is geen must",
      ]}
      whoRight={[
        "Je wilt een lichter topmodel met L3e-kenteken (Ultra Bee HP)",
        "Je zoekt een licht instapmodel voor eigen terrein (Hyper Bee)",
        "Je wilt veel keuze in upgrades en onderdelen",
        "Je waardeert de grootste community",
      ]}
      verdict={(s) => (
        <>
          <p>
            Topsegment: kies de Talaria Komodo voor maximaal vermogen ({s.spec(KOMODO, "power")}) en de laagste prijs, of de Sur-Ron Ultra Bee HP 2025 voor minder gewicht en de grootste aftermarket. Lichtere klasse: de Talaria Sting MX5 als je met kenteken de weg op wilt, de Sur-Ron Hyper Bee als licht offroad-instapmodel.
          </p>
          <p>Twijfel je? Kom op afspraak langs in Heemstede en zit op beide.</p>
        </>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk alle Talaria modellen", to: "/talaria" }}
      rightLink={{ label: "Bekijk alle Sur-Ron modellen", to: "/sur-ron" }}
    />
  );
}
