import { type ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { SiteBanner } from "./SiteBanner";
import { MobileStickyBar } from "./MobileStickyBar";
import type { BreadcrumbItem } from "./Breadcrumbs";
import { EcPageHero } from "./EcPageHero";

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

/** Legacy name kept for pages that have not moved to EcPageHero yet; renders the same shared header. */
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
    <EcPageHero eyebrow={eyebrow} title={title} intro={description} breadcrumbs={breadcrumbs}>
      {children}
    </EcPageHero>
  );
}
