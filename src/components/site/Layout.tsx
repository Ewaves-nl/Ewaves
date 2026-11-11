import { type ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { SiteBanner } from "./SiteBanner";
import { MobileStickyBar } from "./MobileStickyBar";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="ewaves-theme ec-page bg-background text-foreground antialiased min-h-screen flex flex-col">
      <SiteBanner />
      <Nav />
      <main className="flex-1 pt-[calc(4rem+38px)] md:pt-16 pb-24 lg:pb-0">{children}</main>
      <Footer />
      <MobileStickyBar />
    </div>
  );
}
