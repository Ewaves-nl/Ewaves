import { type ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { SiteBanner } from "./SiteBanner";
import { MobileStickyBar } from "./MobileStickyBar";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground antialiased min-h-screen flex flex-col">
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
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative border-b border-border bg-background overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" />
      <div className="pointer-events-none absolute -left-32 top-0 h-[24rem] w-[24rem] rounded-full blur-[140px] opacity-20 bg-brand" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-20">
        {eyebrow && (
          <p className="text-xs uppercase tracking-[0.3em] text-brand mb-5">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance max-w-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-foreground/70 text-lg leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
