import { type ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { SiteBanner } from "./SiteBanner";
import { MobileStickyBar } from "./MobileStickyBar";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="ewaves-theme ec-page bg-background text-foreground antialiased min-h-screen flex flex-col">
      <SiteBanner />
      <Nav />
      <main className="flex-1 pt-[calc(4rem+38px)] xl:pt-16 pb-24 lg:pb-0">{children}</main>
      <Footer />
      <MobileStickyBar />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  children?: ReactNode;
}) {
  return (
    <section className="ec-overview ec-hero ec-page-hero">
      <div className="ec-container relative">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="ec-page-crumbs" />}
        {eyebrow && <p className="ec-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="ec-hero-intro">{description}</p>}
        {children}
      </div>
    </section>
  );
}
