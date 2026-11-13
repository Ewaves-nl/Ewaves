import { test as it, describe } from "node:test";
import { deepStrictEqual } from "node:assert";
import { socialLinks } from "./business-schema";

describe("socialLinks", () => {
  it("only keeps filled-in links", () => deepStrictEqual(socialLinks({ instagram: "https://instagram.com/x", tiktok: "" }), ["https://instagram.com/x"]));
});
