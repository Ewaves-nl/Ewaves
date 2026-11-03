import { Link } from "@tanstack/react-router";
import { Placeholder } from "./Placeholder";
import { formatPrice, type Product } from "@/lib/products";
import { getProductImage, productImage, storageImg, storageSrcSet } from "@/lib/images";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.status === "sold-out";
  const fallback = getProductImage(product.slug, product.brand);
  const image = product.imageUrl || fallback;
  const hasProductPhoto = Boolean(product.imageUrl) || Boolean(productImage[product.slug]);

  return (
    <Link
      to="/e-crossers/$slug"
      params={{ slug: product.slug }}
      className="group relative rounded-3xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition-all duration-500 flex flex-col"
    >
      <div className="relative">
        <Placeholder
          aspect="aspect-[4/3]"
          src={storageImg(image, 800)}
          srcSet={storageSrcSet(image)}
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          width={800}
          height={600}
          alt={`${product.name} elektrische crossmotor`}
          imageClassName={hasProductPhoto ? "object-contain p-4" : "object-cover"}
        />

        {product.badge && (
          <span className="absolute top-4 left-4 z-10 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold uppercase tracking-wider px-3 py-1">
            {product.badge}
          </span>
        )}
        {product.status === "sale" && !product.badge && (
          <span className="absolute top-4 left-4 z-10 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold uppercase tracking-wider px-3 py-1">
            Sale
          </span>
        )}
        {soldOut && (
          <span className="absolute top-4 left-4 z-10 rounded-full bg-foreground text-background text-[10px] font-semibold uppercase tracking-wider px-3 py-1">
            Verkocht
          </span>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="text-[10px] uppercase tracking-[0.2em] text-foreground/50">
          {product.brand}
        </div>
        <h3 className="font-display text-xl font-semibold mt-1 group-hover:text-brand transition-colors">
          {product.name}
        </h3>
        <p className="mt-2 text-sm text-foreground/60 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-5 pt-5 border-t border-border flex items-end justify-between">
          <div>
            {product.oldPrice && (
              <div className="text-xs text-foreground/40 line-through">
                {formatPrice(product.oldPrice)}
              </div>
            )}
            <div className="font-display text-2xl font-semibold">
              {formatPrice(product.price)}
            </div>
          </div>
          <span
            className={`text-xs ${
              soldOut ? "text-foreground/40" : "text-brand"
            } font-semibold uppercase tracking-wider`}
          >
            {soldOut ? "Bekijk →" : "Bekijk →"}
          </span>
        </div>
      </div>
    </Link>
  );
}
