import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPricedLines, PLATE_FEE } from "./pricing.server";
import { RESERVATION_DEPOSIT } from "./reservation";

function admin(rows: Array<Record<string, unknown>>) {
  return { from() { return { select() { return { async in() { return { data: rows, error: null }; } }; } }; } } as unknown as Parameters<typeof buildPricedLines>[0];
}
const bike = { slug: "test-bike", name: "Test Bike", brand: "Test", price: 5000, is_visible: true, product_type: "e-crosser", is_occasion: false };
const part = { slug: "test-part", name: "Test Part", brand: "Test", price: 50, is_visible: true, product_type: "onderdeel", is_occasion: false };

test("a reservation charges only the deposit and keeps the full price and the rest due", async () => {
  const r = await buildPricedLines(admin([bike]), [{ slug: "test-bike", qty: 3, options: { reservation: true, withPlate: true } }]);
  assert.equal(r.subtotal, RESERVATION_DEPOSIT);
  assert.equal(r.validatedItems[0]!.qty, 1);
  assert.equal(r.validatedItems[0]!.price, RESERVATION_DEPOSIT);
  assert.match(r.validatedItems[0]!.name, /^Aanbetaling reservering Test Bike$/);
  const o = r.validatedItems[0]!.options as { full_price: number; remaining: number };
  assert.equal(o.full_price, 5000 + PLATE_FEE);
  assert.equal(o.remaining, Math.round((5000 + PLATE_FEE - RESERVATION_DEPOSIT) * 100) / 100);
  assert.equal(r.discountLines.length, 0);
});

test("parts cannot be reserved", async () => {
  await assert.rejects(buildPricedLines(admin([part]), [{ slug: "test-part", qty: 1, options: { reservation: true } }]));
});

test("a normal purchase is unchanged", async () => {
  const r = await buildPricedLines(admin([bike]), [{ slug: "test-bike", qty: 1, options: { withPlate: true } }]);
  assert.equal(r.subtotal, Math.round((5000 + PLATE_FEE) * 100) / 100);
});
