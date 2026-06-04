import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="size-2 rounded-full bg-neon animate-pulse-glow" />
          <span className="font-display text-xl font-semibold tracking-tight">
            EWAVES
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-9 text-sm text-foreground/80">
          <a href="#motoren" className="hover:text-neon transition-colors">Motoren</a>
          <a href="#merken" className="hover:text-neon transition-colors">Merken</a>
          <a href="#service" className="hover:text-neon transition-colors">Service</a>
          <a href="#community" className="hover:text-neon transition-colors">Community</a>
          <a href="#contact" className="hover:text-neon transition-colors">Contact</a>
        </nav>
        <a
          href="#motoren"
          className="hidden md:inline-flex items-center h-10 px-5 rounded-full bg-neon text-neon-foreground text-sm font-semibold hover:opacity-90 transition glow-neon"
        >
          Shop
        </a>
      </div>
    </header>
  );
}
