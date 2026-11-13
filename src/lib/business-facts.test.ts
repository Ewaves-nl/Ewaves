import { test, expect } from "bun:test";
import { DEALER_LINE, MOTOR_DELIVERY_LINE, NAP, ON_REQUEST_BRANDS, VISIT_LINE, brandPage, comparisonsFor, motorReturnPolicy } from "./business-facts";

test("dealer of all six brands", () => {
  expect(DEALER_LINE).toBe("Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx");
});

test("Ventus and Stark are on request only", () => {
  expect([...ON_REQUEST_BRANDS]).toEqual(["Ventus", "Stark"]);
});

test("visits are by appointment only, without fixed times", () => {
  expect(VISIT_LINE).toBe("Bezoek uitsluitend op afspraak — plan via WhatsApp, telefoon of het contactformulier.");
  expect(VISIT_LINE).not.toMatch(/\d{1,2}[:.]\d{2}/);
});

test("motorcycle delivery is not free", () => {
  expect(MOTOR_DELIVERY_LINE).toBe("Bezorging in NL, BE en DE in overleg (kosten op aanvraag)");
  expect(MOTOR_DELIVERY_LINE.toLowerCase()).not.toContain("gratis");
});

test("motorcycle return policy keeps 14 days without a free-return claim", () => {
  const p = motorReturnPolicy() as Record<string, unknown>;
  expect(p.merchantReturnDays).toBe(14);
  expect(p.returnPolicyCategory).toBe("https://schema.org/MerchantReturnFiniteReturnWindow");
  expect(p.returnFees).toBeUndefined();
});

test("NAP matches the confirmed business details", () => {
  expect([NAP.name, NAP.street, NAP.postalCode, NAP.city, NAP.phone, NAP.email]).toEqual(["EWaves", "Cruquiusweg 114A-04", "2103 LT", "Heemstede", "+31 6 13793079", "info@ewaves.nl"]);
});

test("brand and comparison links", () => {
  expect(brandPage("Talaria")).toBe("/talaria");
  expect(brandPage("Altis")).toBeUndefined();
  expect(comparisonsFor("Apexx")).toHaveLength(0);
  expect(comparisonsFor("Sur-Ron").map((c) => c.to)).toEqual(["/vergelijken/talaria-vs-sur-ron", "/vergelijken/sur-ron-vs-79bike", "/vergelijken/sur-ron-vs-e-ride-pro"]);
});
