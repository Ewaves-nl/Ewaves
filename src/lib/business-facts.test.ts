import { test } from "node:test";
import { deepStrictEqual, doesNotMatch, ok, strictEqual } from "node:assert";
import { DEALER_LINE, MOTOR_DELIVERY_LINE, NAP, ON_REQUEST_BRANDS, VISIT_LINE, brandPage, comparisonsFor, motorReturnPolicy } from "./business-facts";

test("dealer of all six brands", () => {
  strictEqual(DEALER_LINE, "Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx");
});

test("Ventus and Stark are on request only", () => {
  deepStrictEqual([...ON_REQUEST_BRANDS], ["Ventus", "Stark"]);
});

test("visits are by appointment only, without fixed times", () => {
  strictEqual(VISIT_LINE, "Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier.");
  doesNotMatch(VISIT_LINE, /\d{1,2}[:.]\d{2}/);
});

test("motorcycle delivery is not free", () => {
  strictEqual(MOTOR_DELIVERY_LINE, "Bezorging in NL, BE en DE in overleg (kosten op aanvraag)");
  ok(!MOTOR_DELIVERY_LINE.toLowerCase().includes("gratis"));
});

test("motorcycle return policy keeps 14 days without a free-return claim", () => {
  const p = motorReturnPolicy() as Record<string, unknown>;
  strictEqual(p.merchantReturnDays, 14);
  strictEqual(p.returnPolicyCategory, "https://schema.org/MerchantReturnFiniteReturnWindow");
  strictEqual(p.returnFees, undefined);
});

test("NAP matches the confirmed business details", () => {
  deepStrictEqual([NAP.name, NAP.street, NAP.postalCode, NAP.city, NAP.phone, NAP.email], ["EWaves", "Cruquiusweg 114A-04", "2103 LT", "Heemstede", "+31 6 13793079", "info@ewaves.nl"]);
});

test("brand and comparison links", () => {
  strictEqual(brandPage("Talaria"), "/talaria");
  strictEqual(brandPage("Altis"), "/altis");
  strictEqual(comparisonsFor("Apexx").length, 0);
  deepStrictEqual(comparisonsFor("Sur-Ron").map((c) => c.to), ["/vergelijken/talaria-vs-sur-ron", "/vergelijken/sur-ron-vs-79bike", "/vergelijken/sur-ron-vs-e-ride-pro"]);
});

import { DEALER_LINE as _DL } from "./business-facts";
test("home description names every dealer brand and fits a Google snippet (140–160)", () => {
  const desc = `Elektrische crossmotor kopen met of zonder kenteken (L1e/L3e). ${_DL}. Heemstede, op afspraak`;
  ok(desc.length >= 140 && desc.length <= 160, String(desc.length));
});
