import { describe, it } from "node:test";
import assert from "node:assert";
import { TUNING_BIKES, TUNING_BRANDS } from "../content/tuning-data";
import { bestSetup, computeTuning, stockSetup } from "./tuning-calc";

const bike = (id: string) => TUNING_BIKES.find((b) => b.id === id)!;

describe("tuning calculator", () => {
  it("covers the six brands", () => assert.strictEqual(TUNING_BRANDS.length, 6));
  it("stock setup returns the published figures", () => {
    for (const b of TUNING_BIKES) {
      const r = computeTuning(b, stockSetup(b));
      assert.strictEqual(r.kw, b.kw);
      assert.strictEqual(r.torque, b.torque);
      assert.strictEqual(r.topSpeed, b.topSpeed);
    }
  });
  it("the stock sprocket is always one of the sizes, and no bike offers 47T", () => {
    for (const b of TUNING_BIKES) {
      if (b.stockTeeth === null) assert.strictEqual(b.teethOptions.length, 0);
      else assert.ok(b.teethOptions.includes(b.stockTeeth), b.id);
      assert.ok(!b.teethOptions.includes(47), b.id);
      assert.deepStrictEqual(
        b.teethOptions,
        [...new Set(b.teethOptions)].sort((x, y) => x - y),
      );
    }
  });
  it("goals only pick sprockets that exist", () => {
    for (const b of TUNING_BIKES)
      for (const goal of ["speed", "torque", "power", "stock"] as const) {
        const { teeth } = bestSetup(b, goal);
        assert.ok(teeth === b.stockTeeth || b.teethOptions.includes(teeth!), `${b.id} ${goal}`);
      }
  });
  it("more teeth gives proportional torque and less speed", () => {
    const b = bike("sting-mx5");
    const r = computeTuning(b, { ...stockSetup(b), teeth: 54 });
    assert.strictEqual(r.torque, 562.5);
    assert.strictEqual(Math.round(r.topSpeed), 80);
  });
  it("a kit without a published figure adds no power", () => {
    const b = bike("eride-sr");
    assert.strictEqual(computeTuning(b, { ...stockSetup(b), kitId: "ebmx" }).kw, b.kw);
  });
  it("matches the published torque of the Sigma with 44T (601 Nm)", () => {
    const b = bike("sigma");
    const r = computeTuning(b, { ...stockSetup(b), teeth: 44 });
    assert.ok(Math.abs(r.torque! - 601) < 2);
  });
  it("speed stays below what the power allows", () => {
    const b = bike("falcon-pro");
    const r = computeTuning(b, { ...stockSetup(b), teeth: 40 });
    assert.ok(r.powerLimited);
    assert.strictEqual(r.topSpeed, Math.max(b.topSpeed, r.speedCeiling));
  });
  it("speed gains stay modest: never more than 25% over stock", () => {
    for (const b of TUNING_BIKES)
      assert.ok(computeTuning(b, bestSetup(b, "speed")).topSpeed <= b.topSpeed * 1.25, b.id);
  });
  it("speed and torque goals never rely on another motor", () => {
    for (const b of TUNING_BIKES)
      for (const goal of ["speed", "torque"] as const)
        assert.ok(!computeTuning(b, bestSetup(b, goal)).customMotor, `${b.id} ${goal}`);
  });
  it("power goal picks the strongest kit", () =>
    assert.strictEqual(bestSetup(bike("ultra-bee-hp"), "power").kitId, "tm50"));
});
