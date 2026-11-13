import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, Gauge, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/lib/products";
import { registrationLabel } from "@/lib/registration";
import { getProductImage } from "@/lib/images";
import { useSignedSrc } from "@/lib/signed-image";
import { storageImg, storageSrcSet } from "@/lib/images";

import { occasionSpecs } from "@/lib/occasion-display";

export function OccasionModelCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const image = product.imageUrl || getProductImage(product.slug, product.brand);
  const signedImage = useSignedSrc(storageImg(image, 800));
  const sold = product.status === "sold-out";
  const icons = [CalendarDays, Gauge, Zap];
  return <article className={`ec-model-card group${sold ? " occasion-sold" : ""}`}>
    <Link to="/e-crossers/$slug" params={{ slug: product.slug }} className="ec-model-image" aria-label={`Bekijk occasion ${product.name}`}>
      {signedImage ? <img src={signedImage} srcSet={storageSrcSet(image)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" {...(eager ? { fetchPriority: "high" as const } : {})} alt={`${product.name} occasion elektrische crossmotor`} loading={eager ? "eager" : "lazy"} decoding="async" width={640} height={480} /> : !image ? <span className="ec-image-missing">{product.name}</span> : null}
      <div className="ec-model-badges">
        <span>Occasion</span>
        {product.badge && !["occasion", "verkocht"].includes(product.badge.toLowerCase()) && <span>{product.badge}</span>}
        {sold && <span className="is-neutral">Verkocht</span>}
        {registrationLabel(product) && <span className="is-neutral">{registrationLabel(product)} kenteken</span>}
      </div>
    </Link>
    <div className="ec-model-content">
      <p className="ec-eyebrow">{product.brand}</p>
      <h3><Link to="/e-crossers/$slug" params={{ slug: product.slug }}>{product.name}</Link></h3>
      <p className="ec-model-description">{product.shortDescription}</p>
      <dl className="ec-model-specs">{occasionSpecs(product).map(({ label, value }, i) => {
        const Icon = icons[i] ?? Zap;
        return <div key={label}><dt><Icon aria-hidden="true" />{label}</dt><dd>{value || "—"}</dd></div>;
      })}</dl>
      <div className="ec-model-price"><div>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<strong>{formatPrice(product.price)}</strong></div><span>incl. BTW</span></div>
      <Button asChild className="ec-action ec-model-action"><Link to="/e-crossers/$slug" params={{ slug: product.slug }}><span>Bekijk occasion <ArrowUpRight aria-hidden="true" /></span></Link></Button>
    </div>
  </article>;
}