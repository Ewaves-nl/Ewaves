import { test } from "node:test";
import assert from "node:assert/strict";
import { isHostedMedia } from "./media-available";

test("Lovable CDN media counts as not hosted", () => {
  assert.equal(isHostedMedia("/__l5e/assets-v1/abc/video.mp4"), false);
  assert.equal(isHostedMedia(undefined), false);
});

test("own and storage media count as hosted", () => {
  assert.equal(isHostedMedia("/media/video.mp4"), true);
  assert.equal(isHostedMedia("https://x.supabase.co/storage/v1/object/public/a.png"), true);
});
