import { CalendarDays, MapPin, MessageCircle } from "lucide-react";
import { SectionHead } from "./EcSection";
import { BRAND_PAGES, NAP, NAP_ADDRESS, ON_REQUEST_LINE, VISIT_LINE } from "@/lib/business-facts";
import { PLATE_FEE } from "@/lib/cart";

const fee = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(PLATE_FEE);

/** Official dealer sentence with links to every existing brand page (Altis has no page yet). */
export function DealerBrands() {
  return (
    <>
      Wij zijn officieel dealer van{" "}
      {BRAND_PAGES.slice(0, 4).map((b, i) => (
        <span key={b.to}>{i > 0 && ", "}<a href={b.to}>{b.brand}</a></span>
      ))}
      , Altis en <a href="/apexx">Apexx</a>. {ON_REQUEST_LINE}
    </>
  );
}

/** Services offered, each pointing to the page where it is explained. */
export function ServiceList() {
  return (
    <ul className="ec-list cols-2">
      <li><span>Verkoop van nieuwe <a href="/e-crossers">elektrische crossmotoren</a> en <a href="/occasions">occasions</a></span></li>
      <li><span>Kenteken en RDW-registratie regelen ({fee} bij een model met kentekenoptie)</span></li>
      <li><span>Levering in Nederland, België en Duitsland, in overleg (kosten op aanvraag)</span></li>
      <li><span>Onderhoud en reparatie in onze eigen <a href="/werkplaats">werkplaats</a></span></li>
      <li><span><a href="/onderdelen">Onderdelen</a> voor elektrische crossmotoren</span></li>
      <li><span><a href="/tuning">Tuning</a> en upgrades</span></li>
    </ul>
  );
}

/** How a visit or test ride is arranged: always by appointment, no fixed opening hours. */
export function VisitSteps() {
  const steps = [
    { icon: MessageCircle, t: "1. Plan je afspraak", d: `Stuur een WhatsApp, bel ${NAP.phone} of vul het contactformulier in. Laat weten welk model je wilt bekijken of proefrijden, of waarvoor je naar de werkplaats wilt.` },
    { icon: CalendarDays, t: "2. We spreken een moment af", d: "Er zijn geen vaste openingstijden. We stemmen samen een dag en tijd af, zodat er iemand voor je klaarstaat." },
    { icon: MapPin, t: "3. Kom langs in Heemstede", d: `Je bent welkom aan de ${NAP_ADDRESS}. Je bekijkt de modellen, krijgt advies en bij serieuze interesse kun je proefrijden.` },
  ];
  return (
    <div className="ec-card-grid cols-3">
      {steps.map(({ icon: Icon, t, d }) => (
        <div key={t} className="ec-panel">
          <span className="ec-icon-box"><Icon aria-hidden="true" /></span>
          <h3>{t}</h3>
          <p>{d}</p>
        </div>
      ))}
    </div>
  );
}

/** Location copy for local search: only confirmed facts, no travel times. */
export function LocationSection({ eyebrow = "Locatie", title = "Showroom en werkplaats in Heemstede." }: { eyebrow?: string; title?: string }) {
  return (
    <section className="ec-section ec-local">
      <div className="ec-container">
        <SectionHead eyebrow={eyebrow} title={title} accent="Heemstede" />
        <div className="ec-copy">
          <p>
            EWaves zit aan de <strong>{NAP_ADDRESS}</strong>. Heemstede ligt in Zuid-Kennemerland, vlakbij Haarlem. Daardoor zijn we goed bereikbaar vanuit Haarlem, Amsterdam en de rest van Noord-Holland.
          </p>
          <p>{VISIT_LINE}</p>
          <p>
            Woon je verder weg, in België of in Duitsland? Dan leveren we ook daar. Bezorging van motoren gebeurt in overleg (kosten op aanvraag); ophalen in onze showroom kan ook, op afspraak.
          </p>
          <p>
            <a href={NAP.mapsUrl} target="_blank" rel="noopener noreferrer">Bekijk EWaves op Google Maps →</a>
          </p>
        </div>
      </div>
    </section>
  );
}
