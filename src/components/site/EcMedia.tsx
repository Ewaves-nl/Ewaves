import { Children, Fragment, isValidElement, useId, useState, type ReactElement, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { SignedImg } from "@/components/SignedImg";
import { FULL_WIDTHS, SIZES } from "@/lib/images";
import { videoPoster } from "@/lib/video-posters";
import { ResponsiveImg } from "./ResponsiveImg";
import type { Product } from "@/lib/products";
import heroBgBike from "@/assets/hero-bg-bike.png.asset.json";

/** Muted looping showroom/brand video. */
export function EcVideo({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  return <video className={`ec-media-video ${className}`} src={src} poster={videoPoster(src)} autoPlay muted loop playsInline preload="metadata" aria-label={label} />;
}

/** Photo frame for storage/gallery photos (cropped to fill). */
export function EcPhoto({ src, alt, className = "", sizes, eager }: { src: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  return (
    <div className={`ec-photo ${className}`}>
      <SignedImg src={src} alt={alt} sizes={sizes ?? "(min-width:1024px) 25vw, 50vw"} width={800} height={600} loading={eager ? "eager" : "lazy"} />
    </div>
  );
}

/** Large product shot with orange glow, linking to the product page. */
export function EcProductShot({ product, eager, caption = true }: { product: Product; eager?: boolean; caption?: boolean }) {
  return (
    <Link to="/e-crossers/$slug" params={{ slug: product.slug }} className="ec-shot" aria-label={`Bekijk ${product.name}`}>
      <div className="ec-shot-frame">
        <SignedImg
          src={product.imageUrl}
          alt={`${product.name} elektrische crossmotor`}
          sizes={SIZES.heroSide}
          widths={FULL_WIDTHS}
          width={800}
          height={600}
          priority={!!eager}
        />
      </div>
      {caption && (
        <span className="ec-shot-caption">
          <span><small>{product.brand}</small>{product.name}</span>
          <ArrowUpRight aria-hidden="true" />
        </span>
      )}
    </Link>
  );
}

/** Subtle dark showroom photo behind small pages (cart, checkout, sign-in, payment, 404). */
export function EcBackdrop() {
  return (
    <div className="ec-backdrop" aria-hidden="true">
      <ResponsiveImg src={heroBgBike.url} widths={FULL_WIDTHS} sizes={SIZES.backdrop} alt="" aria-hidden="true" width={1080} height={1080} />
    </div>
  );
}

/** Collapses long copy behind a "Lees meer" button; the full text stays in the HTML. */
export function ReadMore({ children, enabled = true }: { children: ReactNode; enabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!enabled) return <>{children}</>;
  return (
    <div className={`ec-readmore${open ? " is-open" : ""}`}>
      <div id={id} className="ec-readmore-body">{children}</div>
      <div className="ec-readmore-actions">
        <button type="button" className="ec-action ec-outline" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          <span>{open ? "Minder tonen" : "Lees meer"} <ChevronDown aria-hidden="true" className={open ? "rotate-180" : undefined} /></span>
        </button>
      </div>
    </div>
  );
}

/** Splits fragment content into blocks that each start at an <h2>. */
export function splitAtH2(node: ReactNode): ReactNode[][] {
  let kids = Children.toArray(node);
  if (kids.length === 1 && isValidElement(kids[0]) && (kids[0] as ReactElement).type === Fragment) {
    kids = Children.toArray((kids[0] as ReactElement<{ children?: ReactNode }>).props.children);
  }
  const groups: ReactNode[][] = [];
  for (const k of kids) {
    if (!groups.length || (isValidElement(k) && k.type === "h2")) groups.push([k]);
    else groups[groups.length - 1].push(k);
  }
  return groups;
}

/** Visible character count of a React tree. */
export function textLength(node: ReactNode): number {
  if (node == null || typeof node === "boolean") return 0;
  if (typeof node === "string" || typeof node === "number") return String(node).length;
  if (Array.isArray(node)) return node.reduce((n, c) => n + textLength(c), 0);
  if (isValidElement(node)) return textLength((node as ReactElement<{ children?: ReactNode }>).props.children);
  return 0;
}

/** True when the tree contains a <table> (such blocks get the full width). */
export function hasTable(node: ReactNode): boolean {
  if (Array.isArray(node)) return node.some(hasTable);
  if (!isValidElement(node)) return false;
  if (node.type === "table") return true;
  return hasTable(Children.toArray((node as ReactElement<{ children?: ReactNode }>).props.children));
}

/** Long SEO copy as readable blocks: one block per <h2>, two columns on desktop, "Lees meer" when very long. */
export function EcTextBlocks({ children, collapseAt = 2600 }: { children: ReactNode; collapseAt?: number }) {
  const groups = splitAtH2(children);
  const total = textLength(groups);
  const single = groups.length === 1;
  return (
    <ReadMore enabled={total > collapseAt}>
      <div className={`ec-text-grid${single ? " is-single" : ""}`}>
        {groups.map((g, i) => (
          <div key={i} className={`ec-text-block prose${hasTable(g) ? " is-wide" : ""}`}>{g}</div>
        ))}
      </div>
    </ReadMore>
  );
}
