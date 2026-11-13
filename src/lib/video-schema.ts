import { SITE_URL } from "./business-facts";
import talariaSting from "@/assets/talaria-sting.mp4.asset.json";
import talariaKomodo from "@/assets/talaria-komodo.mp4.asset.json";
import bike79Falcon from "@/assets/79bike-falcon.mp4.asset.json";
import altisSigma from "@/assets/altis-sigma.mp4.asset.json";
import altisSigmaShowroom from "@/assets/altis-sigma-showroom.mp4.asset.json";
import werkplaats2 from "@/assets/werkplaats-2.mp4.asset.json";

type Asset = { url: string; created_at?: string };
type VideoMeta = { name: string; description: string; thumb: string; duration?: string };

/**
 * VideoObject data for videos that are actually rendered on a page. Thumbnails are frames taken from
 * the video itself (public/video-thumbs); uploadDate is the asset's upload date.
 */
const META = new Map<string, { asset: Asset } & VideoMeta>([
  [talariaSting.url, { asset: talariaSting, name: "Talaria Sting bij EWaves", description: "Video van de Talaria Sting e-crosser in de EWaves showroom in Heemstede.", thumb: "talaria-sting.jpg", duration: "PT10S" }],
  [talariaKomodo.url, { asset: talariaKomodo, name: "Talaria Komodo bij EWaves", description: "Video van de Talaria Komodo e-crosser bij EWaves in Heemstede.", thumb: "talaria-komodo.jpg", duration: "PT16S" }],
  [bike79Falcon.url, { asset: bike79Falcon, name: "79Bike Falcon bij EWaves", description: "Video van een 79Bike Falcon e-crosser bij EWaves in Heemstede.", thumb: "79bike-falcon.jpg", duration: "PT7S" }],
  [altisSigma.url, { asset: altisSigma, name: "Altis Sigma bij EWaves", description: "Video van de Altis Sigma e-crosser in de EWaves showroom in Heemstede.", thumb: "altis-sigma.jpg", duration: "PT11S" }],
  [altisSigmaShowroom.url, { asset: altisSigmaShowroom, name: "Altis Sigma in de EWaves showroom", description: "Video uit de EWaves showroom in Heemstede met de Altis Sigma.", thumb: "altis-sigma-showroom.jpg", duration: "PT11S" }],
  [werkplaats2.url, { asset: werkplaats2, name: "EWaves werkplaats", description: "Video uit de EWaves werkplaats in Heemstede.", thumb: "werkplaats-2.jpg", duration: "PT18S" }],
]);

/** VideoObject nodes for the given rendered video URLs; unknown URLs are skipped, duplicates removed. */
export function videoObjects(urls: string[]): Record<string, unknown>[] {
  return Array.from(new Set(urls)).flatMap((u) => {
    const m = META.get(u);
    if (!m) return [];
    return [{
      "@type": "VideoObject",
      name: m.name,
      description: m.description,
      thumbnailUrl: `${SITE_URL}/video-thumbs/${m.thumb}`,
      contentUrl: `${SITE_URL}${m.asset.url}`,
      ...(m.asset.created_at ? { uploadDate: m.asset.created_at } : {}),
      ...(m.duration ? { duration: m.duration } : {}),
    }];
  });
}
