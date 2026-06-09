import { createFileRoute } from "@tanstack/react-router";
import { CompareHub, compareHubHead, type CompareFaq } from "@/components/site/CompareHub";

const FAQS: CompareFaq[] = [
  { q: "Wat is sneller: Sur-Ron of E-Ride Pro?", a: "E-Ride Pro SR is significant sneller dan elke standaard Sur-Ron — 25 kW piekvermogen op een lichter frame. Sur-Ron Ultra Bee komt in de buurt van E-Ride Pro 3.0 qua prestaties." },
  { q: "Welke heeft meer aftermarket?", a: "Sur-Ron — geen discussie. De aftermarket voor E-Ride Pro is veel kleiner en gerichter op race-toepassing." },
  { q: "Welke is geschikter voor beginners?", a: "Sur-Ron Light Bee X. E-Ride Pro 2.0 is acceptabel; SR is uitdrukkelijk niet voor beginners." },
  { q: "Welke houdt z'n waarde beter?", a: "Sur-Ron. De resale is uitstekend door grote vraag op de tweedehands markt. E-Ride Pro houdt waarde redelijk, vooral de SR onder ervaren rijders." },
  { q: "Welke kan op kenteken?", a: "Beide bieden L1e-uitvoeringen. Sur-Ron Ultra Bee HP is in bepaalde uitvoeringen L3e leverbaar. E-Ride Pro SR is offroad-only." },
];

export const Route = createFileRoute("/vergelijken/sur-ron-vs-e-ride-pro")({
  head: () => compareHubHead({
    path: "/vergelijken/sur-ron-vs-e-ride-pro",
    title: "Sur-Ron vs E-Ride Pro — bewezen of race-vermogen | EWaves",
    desc: "Sur-Ron Light Bee en Ultra Bee vergeleken met E-Ride Pro 2.0, 3.0 en SR. Vermogen, aftermarket, kenteken en wederverkoopwaarde.",
    leftBrand: "Sur-Ron",
    rightBrand: "E-Ride Pro",
    faqs: FAQS,
  }),
  component: Page,
});

function Page() {
  return (
    <CompareHub
      eyebrow="Vergelijking"
      title="Sur-Ron vs E-Ride Pro — community of race?"
      intro="Sur-Ron is de bewezen klassieker met enorme aftermarket. E-Ride Pro biedt Europees race-DNA en piekvermogen tot 25 kW. Welke past bij jou?"
      leftBrand="Sur-Ron Ultra Bee HP"
      rightBrand="E-Ride Pro SR"
      rows={[
        { label: "Vermogen (continu)", left: "13 kW", right: "12 kW" },
        { label: "Piekvermogen", left: "22 kW", right: "25 kW" },
        { label: "Accu", left: "74V 55Ah", right: "72V (race-config)" },
        { label: "Topsnelheid", left: "110 km/u", right: "110 km/u" },
        { label: "Actieradius", left: "80–120 km", right: "50–90 km" },
        { label: "Gewicht", left: "~95 kg", right: "~70 kg" },
        { label: "Kenteken", left: "L3e mogelijk", right: "Offroad-only" },
        { label: "Geschikt beginner", left: "Met begeleiding", right: "Nee" },
        { label: "Aftermarket", left: "Ruim", right: "Beperkt" },
        { label: "Prijsindicatie", left: "€7.200+", right: "€7.450+" },
      ]}
      intro2={
        <p>
          Beide vlaggenschepen mikken op ervaren rijders, maar het karakter verschilt sterk. <strong>Sur-Ron Ultra Bee HP</strong> is een complete, allround machine met grote accu en optioneel L3e-kenteken voor de openbare weg. <strong>E-Ride Pro SR</strong> is een race-instrument: 25 kg lichter, agressiever afgesteld en met een piekvermogen dat doet denken aan een 250cc benzine-crosser.
        </p>
      }
      whoLeft={[
        "Je wilt openbare weg gebruik (L3e)",
        "Grotere actieradius is belangrijk",
        "Allround karakter — recreatief én sportief",
        "Aftermarket en community zwaarwegend",
      ]}
      whoRight={[
        "Pure offroad / circuit gebruik",
        "Maximaal power-to-weight",
        "Race-georiënteerde afstelling",
        "Komt uit benzine motorcross",
      ]}
      verdict={
        <p>
          Voor <strong>wie ook op de weg wil rijden</strong>: Sur-Ron Ultra Bee HP met L3e-kenteken. Voor <strong>pure offroad en maximale prestaties</strong>: E-Ride Pro SR. Beide doen wat ze beloven, maar mikken op verschillende rijders. Twijfel? Bij EWaves heb je beide platforms gereden — vraag advies.
        </p>
      }
      faqs={FAQS}
      leftLink={{ label: "Bekijk Sur-Ron", to: "/sur-ron" }}
      rightLink={{ label: "Bekijk E-Ride Pro", to: "/e-ride-pro" }}
    />
  );
}
