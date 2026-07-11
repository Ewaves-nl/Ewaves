import { Link } from "@tanstack/react-router";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

/**
 * Visual breadcrumbs (JSON-LD BreadcrumbList is added per-route in head()).
 * Renders a semantic <nav aria-label="Breadcrumb"> for accessibility and SEO.
 */
export function Breadcrumbs({ items, className = "" }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm text-foreground/60 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1">
              {item.to && !isLast ? (
                <Link to={item.to} className="hover:text-brand transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "text-foreground/40 truncate max-w-[60vw]" : ""}>{item.label}</span>
              )}
              {!isLast && <span className="text-foreground/30 mx-1">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
