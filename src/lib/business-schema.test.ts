import { test as it, describe } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { parseOpeningHours, socialLinks } from "./business-schema";

describe("parseOpeningHours", () => {
  it("maps Ma t/m vr, Za and skips Gesloten", () => {
    deepStrictEqual(parseOpeningHours([
      { day: "Ma t/m vr", time: "10:00 – 16:00" },
      { day: "Za", time: "10:00 – 16:00 (op afspraak)" },
      { day: "Zo", time: "Gesloten" },
    ]), [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "16:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "16:00" },
    ]);
  });
});

describe("socialLinks", () => {
  it("only keeps filled-in links", () => deepStrictEqual(socialLinks({ instagram: "https://instagram.com/x", tiktok: "" }), ["https://instagram.com/x"]));
});
