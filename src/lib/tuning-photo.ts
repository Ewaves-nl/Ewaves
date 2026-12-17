import type { CSSProperties } from "react";

/**
 * Where the bike sits inside its product photo (fractions of the image), measured from the transparent edges.
 * Product photos have very different empty margins, so without this some bikes look half the size of others.
 * `file` ties the measurement to one photo: after a new upload the default "contain" fit is used again.
 */
type PhotoFrame = { file: string; aspect: number; box: [number, number, number, number] };

const FRAMES: PhotoFrame[] = [
  { file: "5405aafe-2b6e", aspect: 1, box: [0.073, 0.255, 0.897, 0.741] },
  { file: "bad6ec41-42b1", aspect: 1, box: [0.067, 0.134, 0.948, 0.892] },
  { file: "1b278bd6-747f", aspect: 1, box: [0.022, 0.121, 0.984, 0.877] },
  { file: "90ab4952-1b93", aspect: 1, box: [0.013, 0.188, 0.973, 0.772] },
  { file: "IMG_3700-wit", aspect: 1, box: [0.047, 0.195, 0.958, 0.791] },
  { file: "SE1.webp", aspect: 1, box: [0.055, 0.177, 0.928, 0.8] },
  { file: "IMG_4935", aspect: 1.5, box: [0.077, 0.047, 0.92, 0.956] },
  { file: "DSC_1951", aspect: 1.5, box: [0.148, 0.028, 0.903, 0.878] },
  { file: "IMG_3928", aspect: 1.5, box: [0.078, 0.068, 0.928, 0.934] },
  { file: "8aca2c42-c9ea", aspect: 1.496, box: [0.087, 0.164, 0.903, 0.867] },
  { file: "6e884b30-9456", aspect: 1.425, box: [0.075, 0.125, 0.922, 0.875] },
  { file: "387a6a9f-ee16", aspect: 1.425, box: [0.13, 0.174, 0.869, 0.824] },
  { file: "c3c3a47a-cf72", aspect: 1, box: [0.014, 0.219, 0.992, 0.783] },
  { file: "f5dac5e1-fc69", aspect: 1, box: [0.041, 0.147, 0.973, 0.864] },
  { file: "maverick-zijkant-transparant", aspect: 0.964, box: [0.016, 0.015, 0.983, 0.983] },
];

/** The photo frame is 4:3; the bike may use 94% of its width and 76% of its height (labels sit above and below). */
const FRAME_HEIGHT = 0.75;
const MAX_WIDTH = 0.94;
const MAX_HEIGHT = FRAME_HEIGHT * 0.76;

/** Position that makes the bike itself, not the image, fill the frame; undefined for unmeasured photos. */
export function tuningPhotoStyle(photo: string | undefined): CSSProperties | undefined {
  const frame = photo ? FRAMES.find((f) => photo.includes(f.file)) : undefined;
  if (!frame) return undefined;
  const [x1, y1, x2, y2] = frame.box;
  // Everything in units of the frame width; the image is `scale` wide and `scale / aspect` high.
  const scale = Math.min(MAX_WIDTH / (x2 - x1), (MAX_HEIGHT * frame.aspect) / (y2 - y1));
  const left = 0.5 - (scale * (x1 + x2)) / 2;
  const top = FRAME_HEIGHT / 2 - (scale * (y1 + y2)) / 2 / frame.aspect;
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
  return {
    position: "absolute",
    width: pct(scale),
    height: "auto",
    maxWidth: "none",
    padding: 0,
    left: pct(left),
    top: pct(top / FRAME_HEIGHT),
  };
}
