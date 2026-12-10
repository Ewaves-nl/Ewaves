import OG from "./cutout-og.json";

const OG_IMAGES: Record<string, string> = OG;

/**
 * Share image (JPG on a dark background) for a cut-out product photo.
 * Social networks render transparency as black or white, so transparent photos get a flattened copy.
 */
export function cutoutOgImage(url: string | undefined | null): string | undefined {
  return url ? OG_IMAGES[url] : undefined;
}
