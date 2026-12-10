import { test } from "node:test";
import assert from "node:assert/strict";
import { balanceLines, klarnaInstalmentsAvailable, KLARNA_INSTALMENTS_MAX_EUR } from "./klarna";

const m = (v: string) => ({ currency: "EUR", value: v });
test("lines sum equals amount after balancing", () => {
  const lines = balanceLines(
    [{ quantity: 3, unitPrice: m("33.33"), totalAmount: m("99.99"), vatRate: "21.00", vatAmount: m("17.35") }],
    100,
  );
  const sum = lines.reduce((s, l) => s + Math.round(Number(l.totalAmount.value) * 100), 0);
  assert.equal(sum, 10000);
});
test("instalments hidden above limit", () => {
  assert.equal(klarnaInstalmentsAvailable(KLARNA_INSTALMENTS_MAX_EUR + 1), false);
  assert.equal(klarnaInstalmentsAvailable(500), true);
  assert.equal(klarnaInstalmentsAvailable(6000), true);
  assert.equal(klarnaInstalmentsAvailable(6000.01), false);
});
