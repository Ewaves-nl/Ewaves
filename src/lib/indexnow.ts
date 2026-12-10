import { SITE_URL } from "./business-facts";

/** IndexNow key (public by design): search engines verify it at /<key>.txt on the live domain. */
export const INDEXNOW_KEY = "f5b823f6a1ca7729a3154dfbb7937dc5";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

/** Request body for IndexNow: only own-site paths, each URL once, at most 10.000 per call. */
export function indexNowPayload(paths: string[]) {
  const urlList = Array.from(new Set(paths.filter((p) => p.startsWith("/") && !p.startsWith("//")).map((p) => `${SITE_URL}${p === "/" ? "" : p}`))).slice(0, 10000);
  return { host: new URL(SITE_URL).host, key: INDEXNOW_KEY, keyLocation: INDEXNOW_KEY_LOCATION, urlList };
}
