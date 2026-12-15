import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/lib/site-content";
import { ArrowLeftRight, CreditCard, Mail, Phone, ShieldCheck } from "lucide-react";
import ewavesLogo from "@/assets/ewaves-logo.svg";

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

  const payments = [
    { label: "iDEAL" },
    { label: "Klarna" },
    { label: "Creditcard", icon: CreditCard },
    { label: "Overboeking", icon: ArrowLeftRight },
  ];

  return (
    <footer className="ec-footer">
      <div className="ec-container">
        <div className="ec-footer-top" style={{ ["--footer-cols" as string]: Math.max(1, footer.columns.length) }}>
          <div className="ec-footer-brand">
            <Link to="/" className="ec-footer-logo" aria-label="EWaves.nl: naar de homepage">
              <img src={ewavesLogo} alt="EWaves.nl" width={3847} height={1368} loading="lazy" decoding="async" />
            </Link>
            <p className="ec-footer-desc">{footer.description}</p>
            <address className="ec-footer-address">
              <b>{company.name}</b>
              <span>{company.address_line1}</span>
              {company.address_line2 && <span>{company.address_line2}</span>}
              <span>{company.postal_code} {company.city}</span>
              <span>Showroom en werkplaats uitsluitend op afspraak</span>
              <a href={`tel:${company.phone.replace(/\s/g, "")}`}><Phone aria-hidden="true" />{company.phone}</a>
              <a href={`mailto:${company.email}`}><Mail aria-hidden="true" />{company.email}</a>
            </address>
            {socialLinks.length > 0 && (
              <div className="ec-footer-socials">
                {socialLinks.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
                ))}
              </div>
            )}
          </div>

          {footer.columns.map((col) => (
            <div key={col.title}>
              <p className="ec-footer-heading">{col.title}</p>
              <ul className="ec-footer-links">
                {col.links.map((l) => {
                  const search = l.search ? "?" + new URLSearchParams(l.search).toString() : "";
                  return (
                    <li key={l.to + l.label}>
                      <a href={l.to + search}>{l.label}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="ec-footer-pay">
          <div>
            <p className="ec-footer-heading">Betaal veilig met</p>
            <div className="ec-footer-pay-list">
              {payments.map(({ label, icon: Icon }) => (
                <span key={label}>{Icon && <Icon aria-hidden="true" />}{label}</span>
              ))}
            </div>
          </div>
          <p className="ec-footer-secure"><ShieldCheck aria-hidden="true" />Veilig & versleuteld afrekenen</p>
        </div>

        <div className="ec-footer-bottom">
          <p>© {new Date().getFullYear()} {company.name}. {footer.copyright_extra}</p>
          <nav aria-label="Juridisch">
            {footer.bottom_links.map((l) => (
              <a key={l.to + l.label} href={l.to}>{l.label}</a>
            ))}
          </nav>
        </div>
      </div>

      <div className="ec-footer-mark" aria-hidden="true">{company.name.toUpperCase()}</div>
    </footer>
  );
}
