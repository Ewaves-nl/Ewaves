import { Link } from "@tanstack/react-router";
import { SignedImg } from "@/components/SignedImg";
import { formatPrice } from "@/lib/products";

type Props = {
  category: {
    slug: string;
    title: string;
    short_description: string | null;
    image_url: string | null;
    banner_url: string | null;
    icon: string | null;
    bg_color: string | null;
    label: string | null;
    productCount: number;
    minPrice: number | null;
  };
  brandSlug?: string | null;
};

export function PartCategoryCard({ category, brandSlug }: Props) {
  const image = category.image_url || category.banner_url;
  return (
    <Link
      to="/onderdelen/$slug"
      params={{ slug: category.slug }}
      search={{ merk: brandSlug ?? undefined }}
      className="group relative rounded-3xl border border-border bg-surface overflow-hidden hover:border-brand/50 transition-all duration-500 flex flex-col"
      aria-label={`Bekijk categorie ${category.title}`}
    >
      <div
        className="relative aspect-[4/3] w-full overflow-hidden bg-muted/30"
        style={category.bg_color ? { backgroundColor: category.bg_color } : undefined}
      >
        {image ? (
          <SignedImg
            src={image}
            alt={category.title}
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            width={800}
            height={600}
            className="absolute inset-0 h-full w-full object-contain object-center p-6 sm:p-8"
            loading="lazy"
          />
        ) : category.icon ? (
          <div className="absolute inset-0 grid place-items-center text-6xl">{category.icon}</div>
        ) : (
          <div className="absolute inset-0 grid place-items-center text-foreground/30 text-sm">Geen afbeelding</div>
        )}
        {category.label && (
          <span className="absolute top-4 left-4 z-10 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold uppercase tracking-wider px-3 py-1">
            {category.label}
          </span>
        )}
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold group-hover:text-brand transition-colors">
            {category.title}
          </h3>
          <span className="text-xs text-foreground/50 whitespace-nowrap">
            {category.productCount} {category.productCount === 1 ? "product" : "producten"}
          </span>
        </div>
        {category.short_description && (
          <p className="mt-2 text-sm text-foreground/60 line-clamp-2 flex-1">
            {category.short_description}
          </p>
        )}
        <div className="mt-5 pt-5 border-t border-border flex items-center justify-between">
          {category.minPrice != null ? (
            <div className="text-sm text-foreground/70">
              vanaf <span className="font-semibold text-foreground">{formatPrice(category.minPrice)}</span>
            </div>
          ) : <span className="text-xs text-foreground/40">Binnenkort</span>}
          <span className="text-xs text-brand font-semibold uppercase tracking-wider">Bekijk →</span>
        </div>
      </div>
    </Link>
  );
}
