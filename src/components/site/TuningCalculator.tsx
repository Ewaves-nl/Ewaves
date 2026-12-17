import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { SignedImg } from "@/components/SignedImg";
import { Button } from "@/components/ui/button";
import { TUNING_BIKES, TUNING_BRANDS, type TuningBike } from "@/content/tuning-data";
import { SIZES } from "@/lib/images";
import { tuningPhotoStyle } from "@/lib/tuning-photo";
import {
  bestSetup,
  computeTuning,
  stockSetup,
  type TuningGoal,
  type TuningResult,
  type TuningSetup,
} from "@/lib/tuning-calc";

const GOALS: { goal: TuningGoal; label: string }[] = [
  { goal: "speed", label: "Meer topsnelheid" },
  { goal: "torque", label: "Meer trekkracht" },
  { goal: "power", label: "Meeste vermogen" },
  { goal: "stock", label: "Standaard" },
];
const nl = (n: number) => (Math.round(n * 10) / 10).toLocaleString("nl-NL", { useGrouping: false });
const sameSetup = (a: TuningSetup, b: TuningSetup) => a.teeth === b.teeth && a.kitId === b.kitId;
const signed = (n: number) => `${n > 0 ? "+" : "−"}${nl(Math.abs(n))}`;

function setupParts(s: TuningSetup, r: TuningResult, bike: TuningBike) {
  const parts: string[] = [];
  if (s.teeth !== bike.stockTeeth)
    parts.push(`achtertandwiel ${s.teeth}T (standaard ${bike.stockTeeth}T)`);
  if (s.front && bike.frontOption) parts.push(`voortandwiel ${bike.frontOption.option}T`);
  if (r.kit) parts.push(r.kit.name);
  return parts;
}

function remarks(bike: TuningBike, s: TuningSetup, r: TuningResult) {
  const out: string[] = [];
  if (r.customMotor)
    out.push(
      "Een andere motor heeft een eigen toerental en koppel. Koppel en topsnelheid berekenen we daarom niet, die stemmen we met je af.",
    );
  if (r.powerLimited && !r.customMotor)
    out.push(
      `Met ${nl(r.kw)} kW is ongeveer ${Math.floor(r.speedCeiling)} km/u het maximum door de luchtweerstand. Nog langer gearen levert niets op.`,
    );
  if (!r.customMotor && (r.gearing !== 1 || r.topSpeed !== bike.topSpeed))
    out.push("Koppel en topsnelheid zijn voorzichtig berekend, niet gemeten.");
  if (r.gearing < 0.995)
    out.push(
      "Langere gearing: hogere topsnelheid mogelijk, minder trekkracht onderin en een warmere motor bij langzaam of steil rijden.",
    );
  if (r.gearing > 1.005)
    out.push(
      "Kortere gearing: feller van zijn plek en makkelijker klimmen, maar eerder op zijn toerental.",
    );
  if (s.teeth && bike.stockTeeth && Math.abs(s.teeth - bike.stockTeeth) > 2)
    out.push("Reken op een langere of kortere ketting bij dit verschil in tanden.");
  if (r.kit && r.kit.kw === null)
    out.push(
      `Voor ${r.kit.name} is geen betrouwbaar vermogenscijfer op deze bike bekend. De winst is daarom niet meegeteld.`,
    );
  if (r.kit && r.kw > bike.kw && !r.customMotor)
    out.push(
      "Meer vermogen geeft meestal ook meer koppel. Voor dit pakket is dat niet opgegeven en dus niet meegeteld.",
    );
  if (bike.note) out.push(bike.note);
  return out.length ? out : ["Dit zijn de standaardwaarden zonder kentekenbegrenzing."];
}

/** Photos by product slug, taken from the product rows so each model shows its own bike. */
export type TuningPhotos = Record<string, string>;

const PART_LABEL = { controller: "Controller", battery: "Accu", motor: "Motor" } as const;

export function TuningCalculator({ wa, photos }: { wa: string; photos: TuningPhotos }) {
  const [bike, setBike] = useState<TuningBike>(
    () => TUNING_BIKES.find((b) => b.id === "sting-mx5") ?? TUNING_BIKES[0],
  );
  const [setup, setSetup] = useState<TuningSetup>(() => stockSetup(bike));
  const r = computeTuning(bike, setup);
  const parts = setupParts(setup, r, bike);
  const photo = photos[bike.slug];
  const changed = [
    ...(setup.teeth !== bike.stockTeeth ? [`Achter ${setup.teeth}T`] : []),
    ...(setup.front && bike.frontOption ? [`Voor ${bike.frontOption.option}T`] : []),
    ...(r.kit?.parts ?? []).map((part) => PART_LABEL[part]),
  ];
  const unknownPower = !!r.kit && r.kit.kw === null;
  // Calculated figures are rounded down, so the page never promises too much.
  const speed = Math.floor(r.topSpeed);
  const torque =
    r.torque === null ? null : r.gearing === 1 ? r.torque : Math.floor(r.torque / 5) * 5;
  const torquePct = Math.round((r.gearing - 1) * 100);

  const pick = (next: TuningBike) => {
    setBike(next);
    setSetup(stockSetup(next));
  };
  const message =
    `Hoi EWaves, ik wil graag een prijs voor tuning van mijn ${bike.brand} ${bike.name}. ` +
    `Mijn samenstelling: ${parts.length ? parts.join(", ") : "advies gewenst"}. ` +
    `Berekend: ${unknownPower ? "vermogen nog onbekend" : `${nl(r.kw)} kW`}${torque === null || r.customMotor ? "" : `, ${torque} Nm`}${r.customMotor ? "" : `, ${speed} km/u`}.`;

  return (
    <section className="tuning-calc" aria-labelledby="tuning-calc-heading">
      <div className="ec-category-heading">
        <div>
          <h2 id="tuning-calc-heading">Wat zit er nog in jouw bike?</h2>
        </div>
      </div>
      <p className="tuning-calc-intro">
        Kies je e-crosser, zet er een ander tandwiel of een vermogenspakket op en zie wat dat doet
        met vermogen, koppel en topsnelheid.
      </p>

      <div className="tuning-calc-pick">
        <div className="ec-chip-row" role="group" aria-label="Kies je merk">
          {TUNING_BRANDS.map((brand) => (
            <Chip
              key={brand}
              active={brand === bike.brand}
              onClick={() => pick(TUNING_BIKES.find((b) => b.brand === brand)!)}
            >
              {brand}
            </Chip>
          ))}
        </div>
        <div className="tuning-calc-models" role="group" aria-label="Kies je model">
          {TUNING_BIKES.filter((b) => b.brand === bike.brand).map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={b.id === bike.id}
              onClick={() => pick(b)}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      <div className="tuning-calc-read" aria-live="polite">
        <Meter
          label="Piekvermogen"
          value={nl(r.kw)}
          unit="kW"
          from={bike.kw}
          to={r.kw}
          max={65}
          was={
            unknownPower
              ? "winst: geen opgave"
              : r.kw === bike.kw
                ? "standaard"
                : `was ${nl(bike.kw)}`
          }
          diff={!unknownPower && r.kw !== bike.kw ? `${signed(r.kw - bike.kw)} kW` : undefined}
        />
        {r.customMotor ? (
          <Meter label="Koppel" unit="" from={0} to={0} max={1} was="hangt af van de motor" />
        ) : torque === null || bike.torque === null ? (
          <Meter
            label="Koppel"
            value={torquePct ? `${torquePct > 0 ? "+" : "−"}${Math.abs(torquePct)}` : "Onbekend"}
            unit={torquePct ? "%" : ""}
            text={!torquePct}
            from={1}
            to={r.gearing}
            max={2}
            was="Nm niet opgegeven"
          />
        ) : (
          <Meter
            label="Koppel"
            calculated={torque !== bike.torque}
            value={String(torque)}
            unit="Nm"
            from={bike.torque}
            to={torque}
            max={1400}
            was={torque === bike.torque ? "aan het achterwiel" : `was ${bike.torque}`}
            diff={torque === bike.torque ? undefined : `${signed(torque - bike.torque)} Nm`}
          />
        )}
        {r.customMotor ? (
          <Meter label="Topsnelheid" unit="" from={0} to={0} max={1} was="hangt af van de motor" />
        ) : (
          <Meter
            label="Topsnelheid"
            calculated={speed !== bike.topSpeed}
            value={String(speed)}
            unit="km/u"
            from={bike.topSpeed}
            to={speed}
            max={160}
            was={speed === bike.topSpeed ? "standaard" : `was ${bike.topSpeed}`}
            diff={speed === bike.topSpeed ? undefined : `${signed(speed - bike.topSpeed)} km/u`}
          />
        )}
      </div>

      <div className="tuning-calc-grid">
        <div className="tuning-calc-view">
          <div className="tuning-calc-photo">
            {photo ? (
              <SignedImg
                key={bike.id}
                src={photo}
                sizes={SIZES.heroSide}
                alt={`${bike.brand} ${bike.name}`}
                width={960}
                height={720}
                priority
                style={tuningPhotoStyle(photo)}
              />
            ) : (
              <span className="ec-image-missing">
                {bike.brand} {bike.name}
              </span>
            )}
            {changed.length > 0 && (
              <ul className="tuning-calc-tags" aria-label="Aangepaste onderdelen">
                {changed.map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            )}
          </div>
          <ul className="tuning-calc-remarks">
            {remarks(bike, setup, r).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          {photo && (
            <Link to="/e-crossers/$slug" params={{ slug: bike.slug }} className="ec-card-cta">
              Bekijk de {bike.brand} {bike.name}
            </Link>
          )}
        </div>

        <div className="tuning-calc-controls">
          <div>
            <h3 id="tuning-goal">Wat wil je bereiken?</h3>
            <div className="tuning-calc-goals" role="group" aria-labelledby="tuning-goal">
              {GOALS.map(({ goal, label }) => (
                <Chip
                  key={goal}
                  disabled={goal !== "stock" && sameSetup(bestSetup(bike, goal), stockSetup(bike))}
                  onClick={() => setSetup(bestSetup(bike, goal))}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <h3>Achtertandwiel</h3>
            {bike.teethOptions.length > 1 && (
              <>
                <div
                  className="tuning-calc-teeth"
                  role="group"
                  aria-label="Kies het achtertandwiel"
                >
                  {bike.teethOptions.map((t) => (
                    <Chip
                      key={t}
                      active={t === setup.teeth}
                      onClick={() => setSetup({ ...setup, teeth: t })}
                    >
                      {t}T{t === bike.stockTeeth && <small>standaard</small>}
                    </Chip>
                  ))}
                </div>
                <div className="tuning-calc-ends">
                  <span>Minder tanden: topsnelheid</span>
                  <span>Meer tanden: trekkracht</span>
                </div>
              </>
            )}
            <p className="tuning-calc-small">
              {bike.teethOptions.length > 1 &&
                `Standaard ${bike.stockTeeth}T, ${bike.chain}-ketting. Dit zijn de maten die voor deze bike te koop zijn. `}
              {bike.gearNote}
            </p>
            {bike.frontOption && (
              <label className="tuning-calc-check">
                <input
                  type="checkbox"
                  checked={setup.front}
                  onChange={(e) => setSetup({ ...setup, front: e.target.checked })}
                />
                Voortandwiel {bike.frontOption.option}T in plaats van {bike.frontOption.stock}T
              </label>
            )}
          </div>

          <fieldset>
            <legend>Controller, accu en motor</legend>
            {[
              {
                id: "",
                name: "Standaard",
                kw: bike.kw as number | null,
                text: bike.noKits ?? "Originele controller, accu en motor.",
              },
              ...bike.kits,
            ].map((k) => (
              <label key={`${bike.id}-${k.id}`} className="tuning-calc-kit">
                <input
                  type="radio"
                  name="tuning-kit"
                  value={k.id}
                  checked={setup.kitId === k.id}
                  onChange={() => setSetup({ ...setup, kitId: k.id })}
                />
                <strong>{k.name}</strong>
                <b>{k.kw === null ? "Op aanvraag" : `${nl(k.kw)} kW`}</b>
                <span>{k.text}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="tuning-calc-order">
        <div>
          <h3>
            Jouw {bike.brand} {bike.name}
          </h3>
          <p>
            {parts.length
              ? `${parts.join(", ").replace(/^./, (c) => c.toUpperCase())}. Wij bestellen, monteren en stellen af in Heemstede.`
              : "Nog standaard. Kies hierboven een tandwiel of pakket, of vraag ons om advies."}
          </p>
        </div>
        <Button asChild className="ec-action">
          <a
            href={`${wa}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>
              <MessageCircle aria-hidden="true" />
              {parts.length ? "Vraag prijs via WhatsApp" : "Vraag advies via WhatsApp"}
            </span>
          </a>
        </Button>
      </div>
      <p className="tuning-calc-small tuning-calc-legal">
        Met L1e-kenteken is je bike begrensd op 45 km/u. Getuned rijden is alleen voor privéterrein
        of circuit.
      </p>

      <details className="tuning-calc-method">
        <summary>Zo rekenen we</summary>
        <p>
          We rekenen voorzichtig. Noemen bronnen verschillende cijfers, dan nemen we de laagste
          betrouwbare opgave. Berekende waarden ronden we naar beneden af.
        </p>
        <p>
          Koppel is het koppel aan het achterwiel en verandert evenredig met het aantal tanden: 10%
          meer tanden geeft 10% meer koppel. Koppelwinst van een controller tellen we niet mee.
        </p>
        <p>
          Van de berekende snelheidswinst tonen we 70%, en nooit meer dan het vermogen aankan tegen
          de luchtweerstand (schatting, rijder van 80 kg rechtop). Een controller alleen telt niet
          mee als extra topsnelheid.
        </p>
        <p>
          Het vermogen per pakket is het maximum volgens fabrikant of dealer. Is er geen cijfer, dan
          staat er &ldquo;op aanvraag&rdquo;. De uitkomst in de praktijk hangt af van rijder, accu,
          temperatuur en terrein. Het omzeilen van de accubeveiliging (BMS) rekenen we niet mee
          vanwege het brandrisico.
        </p>
      </details>
    </section>
  );
}

function Chip({
  children,
  active,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      className={`ec-chip${active ? " is-active" : ""}`}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
    >
      <span>{children}</span>
    </Button>
  );
}

function Meter({
  label,
  calculated,
  value,
  text,
  unit,
  from,
  to,
  max,
  was,
  diff,
}: {
  label: string;
  /** Left out when there is no figure to show. */
  value?: string;
  /** Our own calculation instead of a published figure. */
  calculated?: boolean;
  /** The value is a word instead of a figure. */
  text?: boolean;
  unit: string;
  from: number;
  to: number;
  max: number;
  was: string;
  diff?: string;
}) {
  const pct = (n: number) => `${Math.min(100, (n / max) * 100).toFixed(1)}%`;
  return (
    <div>
      <p>
        {label}
        {calculated && <span> (berekend)</span>}
      </p>
      <strong className={value === undefined || text ? "is-text" : undefined}>
        {value ?? "Op maat"}
        <small>{unit}</small>
      </strong>
      <p>
        {was}
        {diff && (
          <>
            {" "}
            <b className={to < from ? "is-less" : undefined}>{diff}</b>
          </>
        )}
      </p>
      <div className="tuning-calc-bar" aria-hidden="true">
        <i style={{ width: pct(to) }} />
        <i style={{ width: pct(Math.min(from, to)) }} />
      </div>
    </div>
  );
}
