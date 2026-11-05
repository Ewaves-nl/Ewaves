import { describe, expect, it } from "vitest";
import { parseOpeningHours, socialLinks } from "./business-schema";

describe("parseOpeningHours", () => {
  it("maps Ma t/m vr, Za and skips Gesloten", () => {
    expect(parseOpeningHours([
      { day: "Ma t/m vr", time: "10:00 – 16:00" },
      { day: "Za", time: "10:00 – 16:00 (op afspraak)" },
      { day: "Zo", time: "Gesloten" },
    ])).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "16:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "16:00" },
    ]);
  });
});

describe("socialLinks", () => {
  it("only keeps filled-in links", () => expect(socialLinks({ instagram: "https://instagram.com/x", tiktok: "" })).toEqual(["https://instagram.com/x"]));
});
