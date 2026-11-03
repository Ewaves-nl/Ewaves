import { describe, it, expect } from "vitest";
import { storageImg, storageSrcSet } from "./images";

const U = "https://x.supabase.co/storage/v1/object/public/product-images/a/b.jpg";
describe("storageImg", () => {
  it("rewrites storage URLs to the render endpoint", () => {
    expect(storageImg(U, 800)).toBe("https://x.supabase.co/storage/v1/render/image/public/product-images/a/b.jpg?width=800&quality=75&resize=contain");
  });
  it("leaves other URLs unchanged", () => {
    expect(storageImg("https://cdn.shopify.com/x.jpg", 800)).toBe("https://cdn.shopify.com/x.jpg");
    expect(storageSrcSet("https://cdn.shopify.com/x.jpg")).toBeUndefined();
  });
  it("builds a srcset", () => {
    expect(storageSrcSet(U, [400, 800])).toContain("width=400&quality=75&resize=contain 400w");
  });
});
