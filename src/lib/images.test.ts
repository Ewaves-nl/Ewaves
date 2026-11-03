import { test } from "node:test";
import { strictEqual, ok } from "node:assert";
import { storageImg, storageSrcSet } from "./images";

const U = "https://x.supabase.co/storage/v1/object/public/product-images/a/b.jpg";
test("storageImg rewrites storage URLs to the render endpoint", () => {
  strictEqual(storageImg(U, 800), "https://x.supabase.co/storage/v1/render/image/public/product-images/a/b.jpg?width=800&quality=75&resize=contain");
});
test("non-storage URLs stay unchanged", () => {
  strictEqual(storageImg("https://cdn.shopify.com/x.jpg", 800), "https://cdn.shopify.com/x.jpg");
  strictEqual(storageSrcSet("https://cdn.shopify.com/x.jpg"), undefined);
});
test("srcset includes widths", () => {
  ok(storageSrcSet(U, [400, 800])?.includes("width=400&quality=75&resize=contain 400w"));
});
test("shopify URLs get a width param and keep existing query", () => {
  strictEqual(storageImg("https://cdn.shopify.com/s/x.jpg?v=12", 400), "https://cdn.shopify.com/s/x.jpg?v=12&width=400");
});
