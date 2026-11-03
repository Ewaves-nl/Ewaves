import { SignedImg } from "@/components/SignedImg";
import { formatPrice } from "@/lib/products";
import type { PartProduct } from "@/lib/parts";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export function PartProductCard({ product, onOrder }: { product: PartProduct; onOrder?: (p: PartProduct) => void }) {
  const inStock = product.stock_status === "in_stock";
  const badges: { label: string; className: string }[] = [];
  if (product.is_new) badges.push({ label: "Nieuw", className: "bg-brand text-brand-foreground" });
  if (product.is_sale || product.old_price) badges.push({ label: "Sale", className: "bg-red-500 text-white" });
  if (product.is_bestseller) badges.push({ label: "Bestseller", className: "bg-foreground text-background" });
  if (product.badge) badges.push({ label: product.badge, className: "bg-surface text-foreground border border-border" });

  return (
    <article className="group rounded-2xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition-all flex flex-col">
      <div className="relative aspect-square bg-muted/20">
        {product.image_url ? (
          <SignedImg
            src={product.image_url}
            alt={product.name}
            sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, 50vw"
            width={480}
            height={480}
            className="absolute inset-0 h-full w-full object-contain p-4"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-foreground/30 text-xs">Geen foto</div>
        )}
        {badges.length > 0 && (
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
            {badges.slice(0, 2).map((b, i) => (
              <span key={i} className={`rounded-full text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 ${b.className}`}>
                {b.label}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        {product.brand && (
          <div className="text-[10px] uppercase tracking-[0.2em] text-foreground/50">{product.brand}</div>
        )}
        <h3 className="font-display text-base font-semibold mt-1 line-clamp-2">{product.name}</h3>
        {product.short_description && (
          <p className="mt-1.5 text-xs text-foreground/60 line-clamp-2 flex-1">{product.short_description}</p>
        )}
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className={`inline-flex items-center gap-1.5 ${inStock ? "text-emerald-500" : "text-foreground/50"}`}>
            <span className={`size-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-foreground/30"}`} />
            {inStock ? "Op voorraad" : product.delivery_time || "Op aanvraag"}
          </span>
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-end justify-between gap-2">
          <div>
            {product.old_price && (
              <div className="text-xs text-foreground/40 line-through">{formatPrice(Number(product.old_price))}</div>
            )}
            <div className="font-display text-lg font-semibold">
              {product.price > 0 ? formatPrice(Number(product.price)) : "Op aanvraag"}
            </div>
          </div>
          {onOrder ? (
            <Button size="sm" onClick={() => onOrder(product)} variant={inStock ? "default" : "outline"}>
              Bekijken
            </Button>
          ) : (
            <Button size="sm" asChild variant={inStock ? "default" : "outline"}>
              <Link to="/onderdeel/$slug" params={{ slug: product.slug }}>Bekijken</Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
