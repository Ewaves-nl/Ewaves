import { test } from "node:test";
import { strictEqual } from "node:assert";
import { contactConversion, isUntrackedPath, linkConversion } from "./rampify";
import { indexNowPayload, INDEXNOW_KEY } from "./indexnow";

test("phone and WhatsApp links count as conversions, other links do not", () => {
  strictEqual(linkConversion("tel:+31613793079"), "contact_phone");
  strictEqual(linkConversion("https://wa.me/31613793079?text=Hoi"), "contact_whatsapp");
  strictEqual(linkConversion("https://api.whatsapp.com/send?phone=31613793079"), "contact_whatsapp");
  strictEqual(linkConversion("/contact"), undefined);
  strictEqual(linkConversion("https://maps.app.goo.gl/x"), undefined);
});
test("a test-ride message is a planned visit, other topics a contact request", () => {
  strictEqual(contactConversion("Proefrit"), "booking_visit");
  strictEqual(contactConversion("Onderdelen"), "contact_form");
});
test("no tracker on admin and sign-in pages", () => {
  strictEqual(isUntrackedPath("/admin/bestellingen"), true);
  strictEqual(isUntrackedPath("/auth"), true);
  strictEqual(isUntrackedPath("/e-crossers"), false);
});
test("IndexNow sends own-site URLs once, with the key location on ewaves.nl", () => {
  const p = indexNowPayload(["/", "/blog/x", "/blog/x", "https://evil.example/x", "//evil.example"]);
  strictEqual(p.urlList.join(), "https://ewaves.nl,https://ewaves.nl/blog/x");
  strictEqual(p.host, "ewaves.nl");
  strictEqual(p.keyLocation, `https://ewaves.nl/${INDEXNOW_KEY}.txt`);
});
