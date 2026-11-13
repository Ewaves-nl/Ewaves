import { test } from "node:test";
import { strictEqual, match } from "node:assert";
import { LICENCES, A_LINE, A1_LINE, A2_LINE } from "./licence-rules";

test("AM from 16", () => strictEqual(LICENCES.AM.minAge, 16));
test("A1 from 18, up to 11 kW and below 0,1 kW/kg", () => {
  strictEqual(LICENCES.A1.minAge, 18); strictEqual(LICENCES.A1.maxKw, 11); match(A1_LINE, /minder dan 0,1 kW per kg/);
});
test("A2 from 20, up to 35 kW and max 0,2 kW/kg", () => {
  strictEqual(LICENCES.A2.minAge, 20); strictEqual(LICENCES.A2.maxKw, 35); match(A2_LINE, /max\. 0,2 kW per kg/);
});
test("A from 21 (not 24); under 24 without 2 years A2 gets code 80", () => {
  strictEqual(LICENCES.A.minAge, 21); strictEqual(LICENCES.A.code80BelowAge, 24); match(A_LINE, /^Rijbewijs A vanaf 21 jaar; .*jonger dan 24 .*2 jaar A2.*code 80/);
});
