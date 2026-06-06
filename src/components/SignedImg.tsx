import { useSignedSrc } from "@/lib/signed-image";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src?: string };

export function SignedImg({ src, ...rest }: Props) {
  const signed = useSignedSrc(src);
  if (!signed) return <div {...(rest as any)} />;
  return <img {...rest} src={signed} />;
}
