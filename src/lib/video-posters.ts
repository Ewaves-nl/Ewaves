import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";
import altisSigma from "@/assets/altis-sigma.mp4.asset.json";
import altisSigmaShowroom from "@/assets/altis-sigma-showroom.mp4.asset.json";
import werkplaats2 from "@/assets/werkplaats-2.mp4.asset.json";
import pTalariaSting from "@/assets/responsive/poster-talaria-sting.webp.asset.json";
import pTalariaKomodo from "@/assets/responsive/poster-talaria-komodo.webp.asset.json";
import pBike79Falcon from "@/assets/responsive/poster-79bike-falcon.webp.asset.json";
import pAltisSigma from "@/assets/responsive/poster-altis-sigma.webp.asset.json";
import pAltisSigmaShowroom from "@/assets/responsive/poster-altis-sigma-showroom.webp.asset.json";
import pWerkplaats2 from "@/assets/responsive/poster-werkplaats-2.webp.asset.json";

/** WebP poster per video: a frame of the video itself (same frames as public/video-thumbs, which stay JPG for SEO). */
const POSTERS = new Map<string, string>([
  [talariaSting.url, pTalariaSting.url],
  [talariaKomodo.url, pTalariaKomodo.url],
  [bike79Falcon.url, pBike79Falcon.url],
  [altisSigma.url, pAltisSigma.url],
  [altisSigmaShowroom.url, pAltisSigmaShowroom.url],
  [werkplaats2.url, pWerkplaats2.url],
]);

/** Poster shown before the video has loaded; undefined when the video has no frame yet. */
export function videoPoster(videoUrl: string): string | undefined {
  return POSTERS.get(videoUrl);
}
