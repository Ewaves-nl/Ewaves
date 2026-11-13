import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BatteryCharging, Gauge, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/lib/products";
import { registrationLabel } from "@/lib/registration";
import { getProductImage, storageImg, storageSrcSet } from "@/lib/images";
import { useSignedSrc } from "@/lib/signed-image";

/** Listing-only card: shared product cards elsewhere intentionally stay unchanged. */
export function ECrosserModelCard({ product, eager = false, plateText }: { product: Product; eager?: boolean; /** Overrides the plate badge text, e.g. "L1e of L3e". */ plateText?: string }) {
  const plate = plateText ?? (registrationLabel(product) ? `${registrationLabel(product)} kenteken` : null);
  const image = product.imageUrl || getProductImage(product.slug, product.brand);
  const signedImage = useSignedSrc(storageImg(image, 800));
  const specs = [
    { icon: Zap, label: "Vermogen", value: product.power },
    { icon: BatteryCharging, label: "Accu", value: product.battery },
    { icon: Gauge, label: product.topSpeed ? "Topsnelheid" : "Bereik", value: product.topSpeed || product.range },
  ];
  return (
    <article className="ec-model-card group">
      <Link to="/e-crossers/$slug" params={{ slug: product.slug }} className="ec-model-image" aria-label={`Bekijk ${product.name}`}>
        {signedImage ? <img src={signedImage} srcSet={storageSrcSet(image)} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" alt={`${product.name} elektrische crossmotor`} loading={eager ? "eager" : "lazy"} decoding="async" {...(eager ? { fetchPriority: "high" as const } : {})} width={640} height={480} /> : !image ? <span className="ec-image-missing">{product.name}</span> : null}
        <div className="ec-model-badges">
          {product.badge && <span>{product.badge}</span>}
          {product.status === "sold-out" ? <span className="is-neutral">Verkocht</span> : product.stock != null && product.stock > 0 && !product.badge ? <span>Uit voorraad</span> : product.status === "sale" && !product.badge ? <span>Sale</span> : null}
          {plate && <span className="is-neutral">{plate}</span>}
        </div>
      </Link>
      <div className="ec-model-content">
        <p className="ec-eyebrow">{product.brand}</p>
        <h3><Link to="/e-crossers/$slug" params={{ slug: product.slug }}>{product.name}</Link></h3>
        <p className="ec-model-description">{product.shortDescription}</p>
        <dl className="ec-model-specs">
          {specs.map(({ icon: Icon, label, value }) => <div key={label}><dt><Icon aria-hidden="true" />{label}</dt><dd>{value || "—"}</dd></div>)}
        </dl>
        <div className="ec-model-price">
          <div>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<strong>{formatPrice(product.price)}</strong></div>
          <span>incl. BTW</span>
        </div>
        <Button asChild className="ec-action ec-model-action"><Link to="/e-crossers/$slug" params={{ slug: product.slug }}><span>Bekijk model <ArrowUpRight aria-hidden="true" /></span></Link></Button>
      </div>
    </article>
  );
}