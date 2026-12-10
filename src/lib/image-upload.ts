/** Client-side preparation of admin photo uploads: at most 3840 px on the longest side, stored as WebP. */
export const MAX_UPLOAD_SIDE = 3840;
export const UPLOAD_WEBP_QUALITY = 0.85;

/** Scales a size down so the longest side fits `max`; never scales up. */
export function fitWithin(width: number, height: number, max = MAX_UPLOAD_SIDE): { width: number; height: number; resized: boolean } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height, resized: false };
  const f = max / longest;
  return { width: Math.max(1, Math.round(width * f)), height: Math.max(1, Math.round(height * f)), resized: true };
}

/** Storage file name; carries the pixel size so pages know the original width (no upscaled variants). */
export function uploadFileName(id: string, ext: string, size?: { width: number; height: number }): string {
  return size ? `${id}_${size.width}x${size.height}.${ext}` : `${id}.${ext}`;
}

export type PreparedImage = { file: File; ext: string; size?: { width: number; height: number } };

const CONVERTIBLE = /^image\/(jpeg|png|webp|avif|bmp)$/;
const extOf = (name: string) => name.split(".").pop()?.toLowerCase() || "bin";
const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));

function draw(bmp: ImageBitmap, width: number, height: number): HTMLCanvasElement | null {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, width, height);
  return c;
}

/** True when any pixel is (partly) transparent; checked on a small copy. */
function hasTransparency(bmp: ImageBitmap): boolean {
  const s = fitWithin(bmp.width, bmp.height, 512);
  const ctx = draw(bmp, s.width, s.height)?.getContext("2d");
  if (!ctx) return true;
  const d = ctx.getImageData(0, 0, s.width, s.height).data;
  for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 255) < 255) return true;
  return false;
}

/**
 * Photos become WebP (quality 0.85), at most 3840 px on the longest side. SVG, GIF and other formats stay
 * untouched; images with transparency stay lossless (the original, or a smaller PNG when it had to be scaled).
 * Falls back to the original file whenever the browser cannot convert it.
 */
export async function prepareImageUpload(file: File): Promise<PreparedImage> {
  const original: PreparedImage = { file, ext: extOf(file.name) };
  if (!CONVERTIBLE.test(file.type) || typeof createImageBitmap !== "function") return original;
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return original;
  }
  try {
    const fit = fitWithin(bmp.width, bmp.height);
    const size = { width: fit.width, height: fit.height };
    const keep: PreparedImage = { ...original, size: { width: bmp.width, height: bmp.height } };
    const base = file.name.replace(/\.[^.]+$/, "") || "foto";
    const make = (blob: Blob, ext: string): PreparedImage => ({ file: new File([blob], `${base}.${ext}`, { type: blob.type }), ext, size });
    const alpha = file.type !== "image/jpeg" && hasTransparency(bmp);
    if (alpha && !fit.resized) return keep;
    const canvas = draw(bmp, fit.width, fit.height);
    if (!canvas) return original;
    if (alpha) {
      const png = await toBlob(canvas, "image/png");
      return png ? make(png, "png") : original;
    }
    const webp = await toBlob(canvas, "image/webp", UPLOAD_WEBP_QUALITY);
    if (webp && webp.type === "image/webp") return !fit.resized && webp.size >= file.size ? keep : make(webp, "webp");
    if (!fit.resized) return keep;
    const jpg = await toBlob(canvas, "image/jpeg", 0.9);
    return jpg ? make(jpg, "jpg") : original;
  } finally {
    bmp.close();
  }
}
