import { useSignedSrc } from "@/lib/signed-image";
import { isResizable } from "@/lib/images";
import { ResponsiveImg } from "@/components/site/ResponsiveImg";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  src?: string | undefined;
  /** srcset widths; defaults to the short card list, pass FULL_WIDTHS for full-width images. */
  widths?: number[] | undefined;
  /** First visible image of the page: eager + high priority. */
  priority?: boolean | undefined;
};

/** Image that automatically serves a responsive srcSet for resizable (storage/Shopify/bundled) URLs. */
export function SignedImg({ src, srcSet, sizes, widths, priority, loading, decoding, ...rest }: Props) {
  const signed = useSignedSrc(src);
  if (!signed || !src) return <div {...(rest as any)} />;
  if (!srcSet && isResizable(src)) {
    return <ResponsiveImg {...rest} src={src} widths={widths} sizes={sizes} priority={priority} loading={loading} decoding={decoding} />;
  }
  return (
    <img
      {...rest}
      src={signed}
      srcSet={srcSet}
      sizes={sizes}
      loading={loading ?? (priority ? "eager" : "lazy")}
      decoding={decoding ?? "async"}
      {...(priority ? { fetchPriority: "high" as const } : {})}
    />
  );
}
