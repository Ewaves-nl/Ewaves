import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/lib/site-content";
import { ArrowLeftRight, CreditCard, ShieldCheck } from "lucide-react";

export function Footer() {
  const c = useSiteContent();
  const { company, socials, footer } = c;

  const socialLinks = [
    socials.instagram && { label: "Instagram", href: socials.instagram },
    socials.tiktok && { label: "TikTok", href: socials.tiktok },
    socials.youtube && { label: "YouTube", href: socials.youtube },
    socials.facebook && { label: "Facebook", href: socials.facebook },
    socials.linkedin && { label: "LinkedIn", href: socials.linkedin },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="relative bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
        <div className="grid lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2 max-w-md">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <span className="size-2 rounded-full bg-brand animate-pulse-glow" />
              <span className="font-display text-2xl font-semibold tracking-tight">
                {company.name.toUpperCase()}
              </span>
            </Link>
            <p className="text-foreground/60 leading-relaxed">{footer.description}</p>
            <div className="mt-8 space-y-1.5 text-sm text-foreground/70">
              <div className="font-semibold text-foreground">{company.name} Showroom</div>
              <div>{company.address_line1}</div>
              {company.address_line2 && <div>{company.address_line2}</div>}
              <div>{company.postal_code} {company.city}</div>
              <div className="pt-2">
                <a href={`mailto:${company.email}`} className="hover:text-brand">{company.email}</a>
              </div>
              <div>
                <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="hover:text-brand">{company.phone}</a>
              </div>
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3 text-sm">
                {socialLinks.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer"
                     className="rounded-full border border-border px-4 py-1.5 hover:border-brand hover:text-brand transition">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {footer.columns.map((col) => (
            <div key={col.title}>
              <div className="text-xs uppercase tracking-[0.25em] text-foreground/50 mb-5">{col.title}</div>
              <ul className="space-y-3 text-sm">
                {col.links.map((l) => {
                  const search = l.search ? "?" + new URLSearchParams(l.search).toString() : "";
                  return (
                    <li key={l.to + l.label}>
                      <a href={l.to + search} className="text-foreground/80 hover:text-brand transition-colors">{l.label}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-10 border-t border-border">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="w-full max-w-xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-border" />
                <span className="text-[10px] font-semibold tracking-[0.25em] text-foreground/50 uppercase whitespace-nowrap">
                  Betaal veilig met
                </span>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-border" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="group relative flex items-center justify-center h-12 bg-surface/40 border border-border/60 rounded-lg overflow-hidden transition-all duration-300 hover:border-foreground/20 hover:bg-surface/60 active:scale-[0.98]">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                  <span className="text-[11px] font-semibold text-foreground/80 uppercase tracking-wider group-hover:text-foreground transition-colors">iDEAL</span>
                </div>

                <div className="group relative flex items-center justify-center h-12 bg-surface/40 border border-border/60 rounded-lg overflow-hidden transition-all duration-300 hover:border-foreground/20 hover:bg-surface/60 active:scale-[0.98]">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                  <span className="text-[11px] font-semibold text-foreground/80 tracking-tight group-hover:text-foreground transition-colors">Klarna</span>
                </div>

                <div className="group relative flex items-center justify-center h-12 bg-surface/40 border border-border/60 rounded-lg overflow-hidden transition-all duration-300 hover:border-foreground/20 hover:bg-surface/60 active:scale-[0.98]">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                  <CreditCard className="w-4 h-4 text-foreground/50 mr-2 group-hover:text-foreground/80 transition-colors" />
                  <span className="text-[10px] font-semibold text-foreground/70 uppercase tracking-wider group-hover:text-foreground transition-colors">Creditcard</span>
                </div>

                <div className="group relative flex items-center justify-center h-12 bg-surface/40 border border-border/60 rounded-lg overflow-hidden transition-all duration-300 hover:border-foreground/20 hover:bg-surface/60 active:scale-[0.98]">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                  <ArrowLeftRight className="w-4 h-4 text-foreground/50 mr-2 group-hover:text-foreground/80 transition-colors" />
                  <span className="text-[10px] font-semibold text-foreground/70 uppercase tracking-wider group-hover:text-foreground transition-colors">Overboeking</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 opacity-60 lg:mt-7">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-[10px] font-medium tracking-wider text-foreground/50 uppercase">Veilig & versleuteld afrekenen</span>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-foreground/40">
            © {new Date().getFullYear()} {company.name}. {footer.copyright_extra}
          </p>
          <div className="flex flex-wrap gap-6 text-xs text-foreground/40">
            {footer.bottom_links.map((l) => (
              <a key={l.to + l.label} href={l.to} className="hover:text-foreground/80">{l.label}</a>
            ))}
          </div>
        </div>

      </div>

      <div className="pointer-events-none select-none overflow-hidden">
        <div className="font-display text-[18vw] leading-none font-semibold text-foreground/[0.03] text-center -mb-[3vw]">
          {company.name.toUpperCase()}
        </div>
      </div>
    </footer>
  );
}
