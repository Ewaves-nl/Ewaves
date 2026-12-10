import { ImageIcon } from "lucide-react";
import { useSignedSrc } from "@/lib/signed-image";
import { isResizable, staticImageSize } from "@/lib/images";
import { ResponsiveImg } from "./ResponsiveImg";

type Props = {
  label?: string;
  aspect?: string;
  className?: string;
  imageClassName?: string;
  note?: string;
  src?: string;
  alt?: string;
  priority?: boolean;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  /** srcset widths; defaults to the short card list. */
  widths?: number[];
};

/**
 * Visuele placeholder die ook als image-frame werkt wanneer `src` is opgegeven.
 */
export function Placeholder({
  label = "Vervang met foto",
  aspect = "aspect-[4/3]",
  className = "",
  imageClassName = "object-cover",
  note,
  src,
  alt,
  priority,
  srcSet,
  sizes,
  width,
  height,
  widths,
}: Props) {
  const auto = !srcSet && isResizable(src);
  const signedSrc = useSignedSrc(src);
  const imgClass = `absolute inset-0 size-full ${imageClassName} transition-transform duration-[1200ms] hover:scale-[1.04]`;
  const dims = src ? staticImageSize(src) : undefined;
  if (src) {
    return (
      <div className={`relative ${aspect} ${className} overflow-hidden rounded-2xl bg-surface border border-border`}>
        {signedSrc && auto && (
          <ResponsiveImg src={src} widths={widths} sizes={sizes} width={width ?? dims?.width ?? 800} height={height ?? dims?.height ?? 600} priority={priority} alt={alt ?? label} className={imgClass} />
        )}
        {signedSrc && !auto && (
          <img
            src={signedSrc}
            srcSet={srcSet}
            sizes={srcSet ? sizes ?? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" : undefined}
            width={width ?? dims?.width ?? 800}
            height={height ?? dims?.height ?? 600}
            {...(priority ? { fetchPriority: "high" as const } : {})}
            alt={alt ?? label}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={imgClass}
          />
        )}
      </div>
    );
  }
  return (
    <div
      className={`relative ${aspect} ${className} overflow-hidden rounded-2xl bg-surface border border-border flex items-center justify-center group`}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, transparent 0 14px, rgba(255,255,255,0.025) 14px 15px)",
        }}
      />
      <div className="relative z-10 text-center px-6 py-4">
        <div className="mx-auto mb-3 size-10 rounded-full border border-border bg-background/60 backdrop-blur flex items-center justify-center text-brand">
          <ImageIcon className="size-4" />
        </div>
        <div className="text-xs uppercase tracking-[0.25em] text-foreground/50">
          {label}
        </div>
        {note && (
          <div className="mt-1 text-[10px] uppercase tracking-wider text-foreground/30">
            {note}
          </div>
        )}
      </div>
    </div>
  );
}
