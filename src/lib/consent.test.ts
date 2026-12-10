import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { canTrack, needsAnswer, onConsentChange, readChoice, saveChoices } from "./consent";

const storage = new Map<string, string>();
let gpc = false;
const signals: unknown[][] = [];
const browser = Object.assign(new EventTarget(), {
  consentAskEverywhere: true,
  gtag: (...args: unknown[]) => signals.push(args),
});
Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { get globalPrivacyControl() { return gpc; } } });
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
} });
beforeEach(() => { storage.clear(); gpc = false; signals.length = 0; });

test("unanswered analytics cannot track where consent is required", async () => {
  assert.equal(readChoice("analytics"), null);
  assert.equal(await canTrack("analytics"), false);
  assert.equal(await needsAnswer(["analytics"]), true);
});
test("accepting analytics grants only analytics and sends Consent Mode", async () => {
  saveChoices({ analytics: "granted" });
  assert.equal(await canTrack("analytics"), true);
  assert.equal(readChoice("advertising"), null);
  assert.equal(await needsAnswer(["analytics"]), false);
  assert.deepEqual(signals.at(-1), ["consent", "update", { analytics_storage: "granted" }]);
});
test("rejecting persists a denial and notifies this tab", async () => {
  let changes = 0;
  const unsubscribe = onConsentChange(() => { changes += 1; });
  saveChoices({ analytics: "denied" });
  unsubscribe();
  assert.equal(changes, 1);
  assert.equal(await canTrack("analytics"), false);
  assert.equal(await needsAnswer(["analytics"]), false);
});
test("a refusal asks again after 183 days but never grants tracking", async () => {
  storage.set("cookie_consent_analytics", JSON.stringify({ choice: "denied", at: Date.now() - 183 * 86400000 - 1000 }));
  assert.equal(await needsAnswer(["analytics"]), true);
  assert.equal(await canTrack("analytics"), false);
});
test("a grant expires after 365 days", async () => {
  storage.set("cookie_consent_analytics", JSON.stringify({ choice: "granted", at: Date.now() - 365 * 86400000 - 1000 }));
  assert.equal(readChoice("analytics"), null);
  assert.equal(await canTrack("analytics"), false);
  assert.equal(await needsAnswer(["analytics"]), true);
});
test("Global Privacy Control overrides a saved acceptance and needs no banner", async () => {
  saveChoices({ analytics: "granted" });
  gpc = true;
  assert.equal(readChoice("analytics"), "denied");
  assert.equal(await canTrack("analytics"), false);
  assert.equal(await needsAnswer(["analytics"]), false);
});
