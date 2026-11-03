import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/products";
import { useSignedSrc } from "@/lib/signed-image";
import { storageImg, storageSrcSet } from "@/lib/images";
import { useCart } from "@/lib/cart";
import type { PartProduct } from "@/lib/parts";

/** Parts overview card; styled by the shared .ec-model-card rules plus .parts-overview additions. */
export function PartModelCard({ product, eager = false }: { product: PartProduct; eager?: boolean }) {
  const cart = useCart();
  const src = useSignedSrc(storageImg(product.image_url, 800));
  const [added, setAdded] = useState(false);
  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(false), 1800); return () => clearTimeout(t); }, [added]);

  const colors = Array.isArray((product as any).colors) ? ((product as any).colors as unknown[]) : [];
  const soldOut = product.stock_status === "out_of_stock" || product.stock_status === "sold_out";
  const inStock = product.stock_status === "in_stock";
  const price = Number(product.price);
  const sale = product.is_sale || !!product.old_price;
  const compat = [product.brand, ...(product.compatible_models ?? []).slice(0, 2)].filter(Boolean).join(" · ");
  const subline = product.short_description || (product.article_number ? `Art.nr. ${product.article_number}` : product.sku ? `SKU ${product.sku}` : "");
  const detail = { to: "/onderdeel/$slug" as const, params: { slug: product.slug } };

  return <article className="ec-model-card part-card group">
    <Link {...detail} className="ec-model-image" aria-label={`Bekijk ${product.name}`}>
      {src ? <img src={src} srcSet={storageSrcSet(product.image_url)} sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, 50vw" {...(eager ? { fetchPriority: "high" as const } : {})} alt={`${product.name} onderdeel ${product.brand}`} loading={eager ? "eager" : "lazy"} decoding="async" width={480} height={480} /> : <span className="ec-image-missing">{product.name}</span>}
      <div className="ec-model-badges">
        {soldOut ? <span className="is-neutral">Uitverkocht</span> : inStock ? <span>Op voorraad</span> : <span className="is-neutral">Op bestelling</span>}
        {sale && <span>Sale</span>}
      </div>
    </Link>
    <div className="ec-model-content">
      {compat && <p className="ec-eyebrow part-compat">{compat}</p>}
      <h3><Link {...detail}>{product.name}</Link></h3>
      {subline && <p className="part-subline">{subline}</p>}
      <div className="ec-model-price"><div>{product.old_price ? <del>{formatPrice(Number(product.old_price))}</del> : null}<strong>{price > 0 ? formatPrice(price) : "Op aanvraag"}</strong></div><span>incl. BTW</span></div>
      {soldOut ? <Button disabled className="ec-action ec-outline ec-model-action"><span>Uitverkocht</span></Button>
        : colors.length > 0 || price <= 0 ? <Button asChild className="ec-action ec-model-action"><Link {...detail}><span>{price <= 0 ? "Bekijk" : "Kies variant"} <ArrowUpRight aria-hidden="true" /></span></Link></Button>
        : <Button className="ec-action ec-model-action" onClick={() => { cart.add(product.slug, 1); setAdded(true); }} aria-live="polite"><span>{added ? <>Toegevoegd <Check aria-hidden="true" /></> : <><ShoppingCart aria-hidden="true" /> In winkelwagen</>}</span></Button>}
    </div>
  </article>;
}
