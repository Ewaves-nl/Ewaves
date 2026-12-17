import type { TuningBike, TuningKit } from "@/content/tuning-data";

export type TuningSetup = {
  /** Chosen rear sprocket; null when the original size of this bike is unknown. */
  teeth: number | null;
  kitId: string;
  front: boolean;
};
export type TuningGoal = "speed" | "torque" | "power" | "stock";
export type TuningResult = {
  kit?: TuningKit;
  kw: number;
  /** New overall gearing relative to stock; above 1 is shorter (more pull). */
  gearing: number;
  torque: number | null;
  topSpeed: number;
  /** Another motor: its rpm and torque differ, so torque and speed cannot be derived from stock. */
  customMotor: boolean;
  /** The gearing allows more speed than the power can push through the air. */
  powerLimited: boolean;
  speedCeiling: number;
};

export const stockSetup = (bike: TuningBike): TuningSetup => ({
  teeth: bike.stockTeeth,
  kitId: "",
  front: false,
});

/** Share of peak power that is left at top speed: losses, voltage sag and heat. Deliberately on the low side. */
const POWER_AT_SPEED = 0.65;
/** Part of the calculated speed gain we show; on the road the motor never reaches its full no-load speed. */
const GAIN_SHARE = 0.7;

/** Estimated speed (km/h) that this peak power can hold against air and rolling resistance, upright 80 kg rider. */
export function powerSpeed(kw: number, bikeWeight: number) {
  let v = 5;
  while (0.39 * v * v * v + 0.02 * (bikeWeight + 80) * 9.81 * v < kw * 1000 * POWER_AT_SPEED)
    v += 0.1;
  return v * 3.6;
}

export function computeTuning(bike: TuningBike, setup: TuningSetup): TuningResult {
  const kit = bike.kits.find((k) => k.id === setup.kitId);
  const kw = kit?.kw ?? bike.kw;
  const front =
    setup.front && bike.frontOption ? bike.frontOption.stock / bike.frontOption.option : 1;
  const rear = setup.teeth && bike.stockTeeth ? setup.teeth / bike.stockTeeth : 1;
  const gearing = rear * front;
  const geared = (bike.topSpeed * (kit?.voltageRatio ?? 1)) / gearing;
  const wanted =
    geared > bike.topSpeed ? bike.topSpeed + (geared - bike.topSpeed) * GAIN_SHARE : geared;
  const speedCeiling = Math.max(bike.topSpeed, powerSpeed(kw, bike.weight));
  return {
    kit,
    kw,
    gearing,
    torque: bike.torque === null ? null : bike.torque * gearing,
    topSpeed: Math.min(wanted, speedCeiling),
    customMotor: !!kit?.parts.includes("motor"),
    powerLimited: wanted > speedCeiling + 0.5,
    speedCeiling,
  };
}

/** Best setup for one goal, using only sprockets that are sold and at most 20% away from stock gearing. */
export function bestSetup(bike: TuningBike, goal: TuningGoal): TuningSetup {
  const base = stockSetup(bike);
  if (goal === "stock") return base;
  const score = (s: TuningSetup) => {
    const r = computeTuning(bike, s);
    if (goal === "power") return r.kw;
    return goal === "speed" ? Math.floor(r.topSpeed) : Math.round(r.gearing * 1000);
  };
  const stock = bike.stockTeeth;
  const sizes =
    stock === null || goal === "power"
      ? [stock]
      : bike.teethOptions
          .filter((t) => Math.abs(t / stock - 1) <= 0.2)
          // Closest to stock first, so equal results keep the smallest change.
          .sort((a, b) => Math.abs(a - stock) - Math.abs(b - stock));
  let best = base;
  const kits = bike.kits.filter((k) => goal === "power" || !k.parts.includes("motor"));
  for (const kitId of ["", ...kits.map((k) => k.id)]) {
    for (const teeth of sizes) {
      const candidate = { ...base, kitId, teeth };
      if (score(candidate) > score(best)) best = candidate;
    }
  }
  return best;
}
