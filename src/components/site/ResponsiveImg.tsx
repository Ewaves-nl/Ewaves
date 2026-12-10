import type { ImgHTMLAttributes } from "react";
import { CARD_WIDTHS, knownImageSize, staticSources, storageImg, storageSrcSet } from "@/lib/images";

export type ResponsiveImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  /** Original image URL (storage, Shopify or bundled asset). */
  src: string;
  /** Widths offered in the srcset; cards keep the short default, full-width images pass FULL_WIDTHS. */
  widths?: number[] | undefined;
  /** The first visible image of a page: loads eagerly with high priority. Everything else is lazy. */
  priority?: boolean | undefined;
};

const DEFAULT_SIZES = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw";

/**
 * One image in the right size for every screen: bundled photos as <picture> (AVIF → WebP → original),
 * storage and Shopify photos with a width-based srcset. The <picture> does not create a box, so styling is unchanged.
 */
export function ResponsiveImg({ src, widths, sizes, priority, width, height, loading, decoding, ...rest }: ResponsiveImgProps) {
  const dims = knownImageSize(src);
  const common = {
    ...rest,
    width: width ?? dims?.width,
    height: height ?? dims?.height,
    loading: loading ?? (priority ? ("eager" as const) : ("lazy" as const)),
    decoding: decoding ?? ("async" as const),
    ...(priority ? { fetchPriority: "high" as const } : {}),
  };
  const sources = staticSources(src);
  if (sources) {
    const s = sizes ?? DEFAULT_SIZES;
    return (
      <picture style={{ display: "contents" }}>
        {sources.avif && <source type="image/avif" srcSet={sources.avif} sizes={s} />}
        <source type="image/webp" srcSet={sources.webp} sizes={s} />
        <img {...common} src={src} />
      </picture>
    );
  }
  const set = storageSrcSet(src, widths ?? CARD_WIDTHS);
  return <img {...common} src={set ? storageImg(src, 828) : src} srcSet={set} sizes={set ? sizes ?? DEFAULT_SIZES : sizes} />;
}
