import { test } from "node:test";
import { deepStrictEqual, strictEqual, match } from "node:assert";
import { getRegistration, normalizeStreet, registrationLabel, roadLegalAnswer } from "./registration";

test("uppercase street values from the admin count as plates (79Bike Falcon Pro = L1E)", () => {
  strictEqual(registrationLabel({ street: "L1E" }), "L1e");
  match(roadLegalAnswer({ street: "L1E" }), /^Ja — dit model is als L1e/);
  strictEqual(normalizeStreet("L3E"), "L3e");
  strictEqual(normalizeStreet("OFFROAD"), "offroad");
});
test("a Kenteken spec row listing both classes gives L1e/L3e", () => {
  const p = { street: "L1e", specs: [{ label: "Kenteken", value: "L1e (brommerkenteken, 45 km/u) of L3e (motorkenteken) — keuze bij bestelling" }] };
  deepStrictEqual(getRegistration(p).classes, ["L1e", "L3e"]);
  strictEqual(registrationLabel(p), "L1e/L3e");
  match(roadLegalAnswer(p), /L1e .* of als L3e/);
});
test("offroad models say no plate and never claim road use", () => {
  strictEqual(registrationLabel({ street: "OFFROAD" }), null);
  match(roadLegalAnswer({ street: "offroad" }), /^Nee — dit model is een offroad-uitvoering/);
});
test("missing street data does not invent a classification", () => {
  strictEqual(registrationLabel({}), null);
  match(roadLegalAnswer({}), /^Neem contact op/);
});
