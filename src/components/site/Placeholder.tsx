import { ImageIcon } from "lucide-react";
import { useSignedSrc } from "@/lib/signed-image";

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
}: Props) {
  const signedSrc = useSignedSrc(src);
  if (src) {
    return (
      <div className={`relative ${aspect} ${className} overflow-hidden rounded-2xl bg-surface border border-border`}>
        {signedSrc && (
          <img
            src={signedSrc}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            width={width}
            height={height}
            alt={alt ?? label}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            className={`absolute inset-0 size-full ${imageClassName} transition-transform duration-[1200ms] hover:scale-[1.04]`}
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
