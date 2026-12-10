import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { fitWithin, uploadFileName } from "./image-upload";

test("uploads are scaled to at most 3840 px on the longest side", () => {
  deepStrictEqual(fitWithin(8024, 5352), { width: 3840, height: 2561, resized: true });
  deepStrictEqual(fitWithin(3000, 6000), { width: 1920, height: 3840, resized: true });
});
test("smaller photos are never scaled up", () => {
  deepStrictEqual(fitWithin(1946, 1301), { width: 1946, height: 1301, resized: false });
  deepStrictEqual(fitWithin(3840, 2160), { width: 3840, height: 2160, resized: false });
});
test("file name carries the pixel size", () => {
  strictEqual(uploadFileName("id", "webp", { width: 3840, height: 2561 }), "id_3840x2561.webp");
  strictEqual(uploadFileName("id", "svg"), "id.svg");
});
