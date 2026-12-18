import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement no longer holds, update the text.
const ULTRA = "surron-ultra-bee-hp-2025";
const FALCON = "79bike-falcon-pro";
const HYPER = "sur-ron-hyper-bee";
const LYNX = "79bike-lynx";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Welke is krachtiger: Sur-Ron of 79Bike?", a: `Met kenteken de Sur-Ron Ultra Bee HP 2025: ${s.spec(ULTRA, "power")} tegen ${s.spec(FALCON, "power")} voor de 79Bike Falcon Pro. Let op: de Ultra Bee HP is een ${s.spec(ULTRA, "plate")}-motor, de Falcon Pro een ${s.spec(FALCON, "plate")}-e-crosser. Bij de overige modellen heeft de 79Bike Lynx (${s.spec(LYNX, "power")}) meer vermogen dan de Sur-Ron Hyper Bee (${s.spec(HYPER, "power")}).` },
  { q: "Welke is voordeliger?", a: `79Bike. De Falcon Pro kost ${s.spec(FALCON, "price")}, de Ultra Bee HP 2025 ${s.spec(ULTRA, "price")}. Bij de overige modellen is de Sur-Ron Hyper Bee (${s.spec(HYPER, "price")}) voordeliger dan de 79Bike Lynx (${s.spec(LYNX, "price")}), maar die zitten in een andere vermogensklasse.` },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron, met grote afstand. Voor 79Bike levert EWaves de standaard onderdelen zelf, maar het aanbod aan upgrades is beperkt." },
  { q: "Wat is de restwaarde?", a: "Sur-Ron houdt op de tweedehandsmarkt over het algemeen beter zijn waarde, omdat het merk langer bekend is. 79Bike is jonger op de markt." },
  { q: "Welke kan op kenteken?", a: `De Sur-Ron Ultra Bee HP 2025 met ${s.spec(ULTRA, "plate")}-kenteken (motorrijbewijs) en de 79Bike Falcon Pro met ${s.spec(FALCON, "plate")}-kenteken (45 km/u, AM-rijbewijs). De Sur-Ron Hyper Bee is een offroad-model zonder kenteken; voor de 79Bike Lynx vertellen we je graag de mogelijkheden.` },
];

export const Route = createFileRoute("/vergelijken/sur-ron-vs-79bike")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/sur-ron-vs-79bike",
    title: "Sur-Ron vs 79Bike: specs, prijs en kenteken | EWaves",
    desc: "Sur-Ron Ultra Bee HP en Hyper Bee tegen 79Bike Falcon Pro en Lynx: vermogen, accu, gewicht, kenteken en prijs uit ons aanbod naast elkaar.",
    leftBrand: "Sur-Ron",
    rightBrand: "79Bike",
    faqs,
    products: loaderData?.products,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Sur-Ron vs 79Bike: gevestigd merk tegen uitdager"
      intro="Sur-Ron is het bekendste merk met de grootste aftermarket; 79Bike concurreert op prijs. We zetten de modellen uit ons aanbod naast elkaar."
      leftBrand="Sur-Ron"
      rightBrand="79Bike"
      pairs={[
        { left: ULTRA, right: FALCON, title: "Met kenteken: Sur-Ron Ultra Bee HP 2025 vs 79Bike Falcon Pro" },
        { left: HYPER, right: LYNX, title: "Lichter instapmodel tegen sterkere crosser: Sur-Ron Hyper Bee vs 79Bike Lynx" },
      ]}
      extraRows={[
        { label: "Aftermarket", left: "Zeer ruim", right: "Beperkt" },
        { label: "Restwaarde", left: "Goed", right: "Redelijk" },
      ]}
      intro2={(s) => (
        <p>
          Deze modellen zitten niet in precies dezelfde klasse. De Sur-Ron Ultra Bee HP 2025 is een {s.spec(ULTRA, "plate")}-motor met {s.spec(ULTRA, "power")} voor {s.spec(ULTRA, "price")}; de 79Bike Falcon Pro is een {s.spec(FALCON, "plate")}-e-crosser met {s.spec(FALCON, "power")} voor {s.spec(FALCON, "price")}. Daarnaast is de 79Bike Lynx ({s.spec(LYNX, "power")}) een stuk sterker dan de lichte Sur-Ron Hyper Bee ({s.spec(HYPER, "power")}, {s.spec(HYPER, "weight")}). Sur-Ron wint op aftermarket en restwaarde, 79Bike op prijs.
        </p>
      )}
      whoLeft={[
        "Je wilt een krachtige motor met L3e-kenteken (Ultra Bee HP)",
        "Je zoekt een licht instapmodel voor eigen terrein (Hyper Bee)",
        "Restwaarde en aftermarket zijn belangrijk",
        "Je waardeert een grote community",
      ]}
      whoRight={[
        "Je wilt de beste prijs-kwaliteitverhouding",
        "Je wilt de weg op met L1e-kenteken (Falcon Pro)",
        "Je wilt op eigen terrein veel vermogen voor je geld (Lynx)",
        "Geen behoefte aan uitgebreide upgrades",
      ]}
      verdict={(s) => (
        <p>
          Wil je het meeste vermogen met kenteken en de grootste aftermarket: Sur-Ron Ultra Bee HP 2025 ({s.spec(ULTRA, "power")}). Wil je de beste prijs-kwaliteitverhouding met kenteken: 79Bike Falcon Pro ({s.spec(FALCON, "price")}). Voor eigen terrein: de Sur-Ron Hyper Bee als licht instapmodel, de 79Bike Lynx als je meer vermogen wilt.
        </p>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk Sur-Ron", to: "/sur-ron" }}
      rightLink={{ label: "Bekijk 79Bike", to: "/79bike" }}
    />
  );
}
