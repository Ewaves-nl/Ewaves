import { useSignedSrc } from "@/lib/signed-image";
import { isResizable, storageImg, storageSrcSet } from "@/lib/images";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src?: string };

/** Image that automatically serves a responsive srcSet for resizable (storage/Shopify/bundled) URLs. */
export function SignedImg({ src, srcSet, sizes, loading, decoding, ...rest }: Props) {
  const auto = !srcSet && isResizable(src);
  const signed = useSignedSrc(auto ? storageImg(src, 800) : src);
  if (!signed) return <div {...(rest as any)} />;
  const set = srcSet ?? (auto ? storageSrcSet(src) : undefined);
  return (
    <img
      {...rest}
      src={signed}
      srcSet={set}
      sizes={set ? sizes ?? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" : sizes}
      loading={loading ?? "lazy"}
      decoding={decoding ?? "async"}
    />
  );
}
