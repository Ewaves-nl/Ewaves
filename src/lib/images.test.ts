import { test } from "node:test";
import { strictEqual, ok } from "node:assert";
import { storageImg, storageSrcSet } from "./images";

const U = "https://x.supabase.co/storage/v1/object/public/product-images/a/b.jpg";
test("storageImg rewrites storage URLs to the render endpoint", () => {
  strictEqual(storageImg(U, 800), "https://x.supabase.co/storage/v1/render/image/public/product-images/a/b.jpg?width=800&quality=75&resize=contain");
});
test("non-storage URLs stay unchanged", () => {
  strictEqual(storageImg("https://example.com/x.jpg", 800), "https://example.com/x.jpg");
  strictEqual(storageSrcSet("https://example.com/x.jpg"), undefined);
});
test("srcset includes widths", () => {
  ok(storageSrcSet(U, [400, 800])?.includes("width=400&quality=75&resize=contain 400w"));
});
test("shopify URLs get a width param and keep existing query", () => {
  strictEqual(storageImg("https://cdn.shopify.com/s/x.jpg?v=12", 400), "https://cdn.shopify.com/s/x.jpg?v=12&width=400");
});

import { clampWidths, FULL_WIDTHS, CARD_WIDTHS, knownImageSize, staticSources, heroPreloadLink } from "./images";
import heroBgBike from "../assets/hero-bg-bike.png.asset.json";

test("default srcset reaches 4K; Shopify gets 3840, storage is capped at what it can deliver (3000)", () => {
  strictEqual(FULL_WIDTHS.join(), "400,640,828,1080,1280,1600,1920,2560,3840");
  ok(storageSrcSet("https://cdn.shopify.com/s/x.jpg")?.endsWith("width=3840 3840w"));
  const s = storageSrcSet(U) ?? "";
  ok(s.includes("width=2560&quality=70&resize=contain 2560w"));
  ok(s.endsWith("width=3000&quality=70&resize=contain 3000w"));
  ok(!s.includes("3840"));
});
test("quality is 75 up to 1280 and 70 from 1600", () => {
  ok(storageImg(U, 1280).includes("quality=75"));
  ok(storageImg(U, 1600).includes("quality=70"));
});
test("card list stays small", () => {
  ok(!storageSrcSet(U, CARD_WIDTHS)?.includes("1600w"));
});
test("no width above the original when the size is known", () => {
  strictEqual(clampWidths(FULL_WIDTHS, 1500).join(), "400,640,828,1080,1280,1500");
  strictEqual(clampWidths([120, 240], 3000).join(), "120,240");
  const sized = "https://x.supabase.co/storage/v1/object/public/product-images/abc_1946x1301.webp";
  strictEqual(knownImageSize(sized)?.width, 1946);
  const s = storageSrcSet(sized) ?? "";
  ok(s.endsWith("1946w") && !s.includes("2560w"));
  ok(storageSrcSet(U, FULL_WIDTHS, 900)?.endsWith("900w"));
});
test("bundled images offer AVIF and WebP, never wider than the original", () => {
  const s = staticSources(heroBgBike.url);
  ok(s?.avif && s.webp);
  ok(s.avif.endsWith("1080w") && s.webp.endsWith("1080w"));
  const link = heroPreloadLink(heroBgBike.url);
  strictEqual(link?.imageSizes, "100vw");
  strictEqual(link?.type, "image/avif");
  strictEqual(link?.imageSrcSet, s.avif);
});
