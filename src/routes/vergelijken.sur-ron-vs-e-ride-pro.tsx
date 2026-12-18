import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, loadCompareData, type CompareFaq, type CompareSpecs } from "@/components/site/CompareHub";

// Every number below comes from the product rows (CompareSpecs); only the judgements are written here.
// If the product data changes so that a judgement no longer holds, update the text.
const ULTRA = "surron-ultra-bee-hp-2025";
const SR = "e-ride-pro-sr";
const HYPER = "sur-ron-hyper-bee";
const MINI = "e-ride-pro-mini-r";

const faqs = (s: CompareSpecs): CompareFaq[] => [
  { q: "Wat is krachtiger: Sur-Ron of E-Ride Pro?", a: `De E-Ride Pro SR: ${s.spec(SR, "power")} tegen ${s.spec(ULTRA, "power")} voor de Sur-Ron Ultra Bee HP 2025 (maximaal vermogen volgens fabrieksopgave). Bij de jeugd-/instapmodellen heeft de E-Ride Pro Mini R (${s.spec(MINI, "power")}) meer vermogen dan de Sur-Ron Hyper Bee (${s.spec(HYPER, "power")}).` },
  { q: "Welke heeft de grootste accu?", a: `De Sur-Ron Ultra Bee HP 2025 met ${s.spec(ULTRA, "battery")}. De E-Ride Pro SR heeft ${s.spec(SR, "battery")}.` },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron, ruim. Het aanbod aan upgrades voor E-Ride Pro is veel kleiner." },
  { q: "Welke is lichter?", a: `De E-Ride Pro SR weegt ${s.spec(SR, "weight")}, de Sur-Ron Ultra Bee HP 2025 ${s.spec(ULTRA, "weight")}. Bij de instapmodellen is de Sur-Ron Hyper Bee (${s.spec(HYPER, "weight")}) lichter dan de E-Ride Pro Mini R (${s.spec(MINI, "weight")}).` },
  { q: "Welke kan op kenteken?", a: `De Sur-Ron Ultra Bee HP 2025 is leverbaar met ${s.spec(ULTRA, "plate")}-kenteken, de E-Ride Pro SR met ${s.spec(SR, "plate")}-kenteken. De Hyper Bee en de Mini R zijn offroad-modellen.` },
];

export const Route = createFileRoute("/vergelijken/sur-ron-vs-e-ride-pro")({
  loader: () => loadCompareData(),
  head: ({ loaderData }) => compareHubHead({
    path: "/vergelijken/sur-ron-vs-e-ride-pro",
    title: "Sur-Ron vs E-Ride Pro: Ultra Bee HP of SR? | EWaves",
    desc: "Sur-Ron Ultra Bee HP 2025 tegen E-Ride Pro SR, en Hyper Bee tegen Mini R. Vermogen, accu, gewicht, kenteken en prijs uit ons aanbod.",
    leftBrand: "Sur-Ron",
    rightBrand: "E-Ride Pro",
    faqs,
    products: loaderData?.products,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Sur-Ron vs E-Ride Pro: aftermarket of vermogen?"
      intro="Sur-Ron is de bekende naam met de grootste aftermarket. E-Ride Pro levert veel vermogen per euro. We zetten de modellen uit ons aanbod naast elkaar."
      leftBrand="Sur-Ron"
      rightBrand="E-Ride Pro"
      pairs={[
        { left: ULTRA, right: SR, title: "Topmodellen: Sur-Ron Ultra Bee HP 2025 vs E-Ride Pro SR" },
        { left: HYPER, right: MINI, title: "Jeugd en instap, offroad: Sur-Ron Hyper Bee vs E-Ride Pro Mini R" },
      ]}
      extraRows={[{ label: "Aftermarket", left: "Zeer ruim", right: "Beperkt" }]}
      intro2={(s) => (
        <p>
          De E-Ride Pro SR heeft het meeste vermogen ({s.spec(SR, "power")} tegen {s.spec(ULTRA, "power")}) en is voordeliger ({s.spec(SR, "price")} tegen {s.spec(ULTRA, "price")}). De Sur-Ron Ultra Bee HP 2025 heeft de grootste accu ({s.spec(ULTRA, "battery")}) en de grootste aftermarket. Bij de lichte offroad-modellen is de E-Ride Pro Mini R sterker ({s.spec(MINI, "power")}), de Sur-Ron Hyper Bee lichter en voordeliger ({s.spec(HYPER, "weight")}, {s.spec(HYPER, "price")}).
        </p>
      )}
      whoLeft={[
        "Je wilt de grootste accu in deze klasse (Ultra Bee HP)",
        "Aftermarket en community wegen zwaar",
        "Je zoekt een licht en voordelig instapmodel (Hyper Bee)",
        "Je wilt een bekende merknaam",
      ]}
      whoRight={[
        "Je wilt het meeste vermogen voor je geld (SR)",
        "Je wilt kunnen kiezen in kentekenuitvoering",
        "Je zoekt een sterker jeugd-/instapmodel (Mini R)",
        "Je komt uit benzine-motorcross",
      ]}
      verdict={(s) => (
        <p>
          Voor het meeste vermogen per euro: E-Ride Pro SR ({s.spec(SR, "power")}, {s.spec(SR, "price")}). Voor de grootste accu, aftermarket en community: Sur-Ron Ultra Bee HP 2025. Voor jonge rijders op eigen terrein: de Sur-Ron Hyper Bee als lichtste instap, de E-Ride Pro Mini R als je meer vermogen wilt. Twijfel? Vraag advies bij EWaves.
        </p>
      )}
      faqs={faqs}
      leftLink={{ label: "Bekijk Sur-Ron", to: "/sur-ron" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
