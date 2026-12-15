import { test } from "node:test";
import assert from "node:assert/strict";
import { fixGallery, fixPhoto } from "./photo-fixes";

const B = "https://x.supabase.co/storage/v1/object/public/product-images/e-ride-pro/";

test("Mini R black-studio photo shows the white-studio cut-out", () => {
  assert.equal(fixPhoto(`${B}e-ride-pro-mini-r/IMG_3700-zwart.webp`), `${B}e-ride-pro-mini-r/IMG_3700-wit.webp`);
});

test("gallery drops hidden photos and the duplicates the replacement creates", () => {
  const g = fixGallery([`${B}e-ride-pro-mini-r/IMG_3700-zwart.webp`, `${B}e-ride-pro-mini-r/IMG_3700-wit.webp`, `${B}e-ride-pro-sr-long-seat-road-legal/IMG_3970.webp`, `${B}e-ride-pro-sr-long-seat-road-legal/IMG_3928.webp`]);
  assert.deepEqual(g, [`${B}e-ride-pro-mini-r/IMG_3700-wit.webp`, `${B}e-ride-pro-sr-long-seat-road-legal/IMG_3928.webp`]);
});

test("other photos pass unchanged", () => {
  assert.equal(fixPhoto("https://cdn.shopify.com/a.jpg"), "https://cdn.shopify.com/a.jpg");
  assert.equal(fixPhoto(null), undefined);
});
