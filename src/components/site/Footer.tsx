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

        <div className="pt-8 border-t border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="uppercase tracking-[0.2em] text-foreground/50 mr-1">Betaal veilig met</span>
            <span className="px-2 py-1 rounded-md bg-surface border border-border text-foreground/80">iDEAL</span>
            <span className="px-2 py-1 rounded-md bg-surface border border-border text-foreground/80">Bancontact</span>
            <span className="px-2 py-1 rounded-md bg-surface border border-border text-foreground/80">Creditcard</span>
            <span className="px-2 py-1 rounded-md bg-surface border border-border text-foreground/80">PayPal</span>
            <span className="px-2 py-1 rounded-md bg-[#FFA8CD]/15 border border-[#FFA8CD]/40 text-[#FFA8CD] font-semibold">Klarna — achteraf betalen</span>
          </div>
          <p className="text-xs text-foreground/40">
            © {new Date().getFullYear()} {company.name}. {footer.copyright_extra}
          </p>
        </div>
        <div className="pt-4 flex justify-end">
          <div className="flex gap-6 text-xs text-foreground/40">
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
