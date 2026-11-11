import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, X, type LucideIcon } from "lucide-react";
import { SignedImg } from "@/components/SignedImg";
import { storageImg, storageSrcSet } from "@/lib/images";

/**
 * Shared building blocks for product detail pages (.ewaves-theme.ec-overview.ec-detail).
 * Styling lives in styles.css under the ec-detail-* classes so other pages can reuse it.
 */

export type DetailBadge = { label: string; neutral?: boolean };

export function DetailGallery({
  images,
  alt,
  badges = [],
  caption,
  activeIdx,
  onSelect,
  maxThumbs = 6,
}: {
  images: string[];
  alt: string;
  badges?: DetailBadge[];
  caption?: ReactNode;
  activeIdx: number;
  onSelect: (i: number) => void;
  maxThumbs?: number;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const hero = images[activeIdx] ?? images[0];
  const thumbs = images.slice(0, maxThumbs);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => ((i ?? 0) + 1) % images.length);
      if (e.key === "ArrowLeft") setLightbox((i) => ((i ?? 0) - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, images.length]);

  return (
    <div className="ec-detail-media">
      <button
        type="button"
        className="ec-detail-stage"
        onClick={() => hero && setLightbox(activeIdx)}
        aria-label="Bekijk afbeelding op groot formaat"
      >
        {hero ? (
          <SignedImg
            src={storageImg(hero, 800)}
            srcSet={storageSrcSet(hero)}
            sizes="(min-width:1024px) 55vw, 100vw"
            width={1200}
            height={900}
            alt={alt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <span className="ec-image-missing">Geen foto</span>
        )}
        {badges.length > 0 && (
          <span className="ec-model-badges">
            {badges.map((b) => (
              <span key={b.label} className={b.neutral ? "is-neutral" : undefined}>{b.label}</span>
            ))}
          </span>
        )}
        {caption && <span className="ec-detail-caption">{caption}</span>}
        {hero && <span className="ec-detail-zoom" aria-hidden="true"><Maximize2 /></span>}
      </button>

      {thumbs.length > 1 && (
        <div className="ec-detail-thumbs">
          {thumbs.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => onSelect(i)}
              className={`ec-detail-thumb${i === activeIdx ? " is-active" : ""}`}
              aria-label={`Toon afbeelding ${i + 1}`}
              aria-pressed={i === activeIdx}
            >
              <SignedImg src={storageImg(src, 240)} srcSet={storageSrcSet(src, [120, 240])} sizes="120px" width={120} height={120} alt={`${alt} – foto ${i + 1}`} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}

      {lightbox !== null && images.length > 0 && (
        <div className="ec-detail-lightbox" onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label={alt}>
          <button type="button" className="ec-detail-lb-btn is-close" onClick={(e) => { e.stopPropagation(); setLightbox(null); }} aria-label="Sluit"><X /></button>
          {images.length > 1 && (
            <>
              <button type="button" className="ec-detail-lb-btn is-prev" onClick={(e) => { e.stopPropagation(); setLightbox((i) => ((i ?? 0) - 1 + images.length) % images.length); }} aria-label="Vorige"><ChevronLeft /></button>
              <button type="button" className="ec-detail-lb-btn is-next" onClick={(e) => { e.stopPropagation(); setLightbox((i) => ((i ?? 0) + 1) % images.length); }} aria-label="Volgende"><ChevronRight /></button>
            </>
          )}
          <SignedImg src={storageImg(images[lightbox], 1600)} srcSet={storageSrcSet(images[lightbox])} sizes="100vw" alt={alt} onClick={(e) => e.stopPropagation()} />
          {images.length > 1 && <div className="ec-detail-lb-count">{lightbox + 1} / {images.length}</div>}
        </div>
      )}
    </div>
  );
}

export function DetailKeySpecs({ items }: { items: { icon: LucideIcon; label: string; value?: string | null }[] }) {
  const shown = items.filter((i) => i.value);
  if (shown.length === 0) return null;
  return (
    <dl className="ec-detail-keyspecs" data-count={shown.length}>
      {shown.map(({ icon: Icon, label, value }) => (
        <div key={label}>
          <dt><Icon aria-hidden="true" />{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DetailOptionGroup({ label, value, wrap = false, children }: { label: string; value?: string; wrap?: boolean; children: ReactNode }) {
  return (
    <div className="ec-detail-optgroup" role="group" aria-label={label}>
      <div className="ec-detail-optlabel">{label}{value && <span>{value}</span>}</div>
      <div className={`ec-detail-options${wrap ? " is-wrap" : ""}`}>{children}</div>
    </div>
  );
}

export function DetailOption({ active, onClick, title, sub, swatch, ariaLabel }: { active: boolean; onClick: () => void; title: string; sub?: string; swatch?: string; ariaLabel?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} aria-label={ariaLabel} className={`ec-chip ec-detail-option${active ? " is-active" : ""}`}>
      <span>
        {swatch && <i className="ec-detail-swatch" style={{ backgroundColor: swatch }} aria-hidden="true" />}
        <span className="ec-detail-option-text"><strong>{title}</strong>{sub && <small>{sub}</small>}</span>
      </span>
    </button>
  );
}

export function DetailQty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="ec-detail-qty" role="group" aria-label="Aantal">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="Minder" disabled={value <= 1}><Minus aria-hidden="true" /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Meer"><Plus aria-hidden="true" /></button>
    </div>
  );
}

export function DetailUsps({ items }: { items: { icon: LucideIcon; label: string }[] }) {
  return (
    <ul className="ec-detail-usps">
      {items.map(({ icon: Icon, label }) => (
        <li key={label}><Icon aria-hidden="true" />{label}</li>
      ))}
    </ul>
  );
}

export function DetailSection({ title, sub, aside, children, className = "" }: { title: string; sub?: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`ec-detail-section ${className}`}>
      <div className="ec-category-heading">
        <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
        {aside && <span>{aside}</span>}
      </div>
      {children}
    </section>
  );
}

export function DetailSpecTable({ rows, wide = false }: { rows: [string, string][]; wide?: boolean }) {
  return (
    <dl className={`ec-detail-specs${wide ? " is-wide" : ""}`}>
      {rows.map(([k, v], i) => (
        <div key={`${k}-${i}`}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

export function DetailFaq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="ec-detail-faq">
      {faqs.map((f) => (
        <details key={f.q}>
          <summary>
            <span>{f.q}</span>
            <span className="ec-faq-icon" aria-hidden="true"><Plus className="ec-faq-plus" /><Minus className="ec-faq-minus" /></span>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function DetailHelp({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children: ReactNode }) {
  return (
    <section className="ec-help ec-detail-help">
      <div><p className="ec-eyebrow">{eyebrow}</p><h2 className="mt-3">{title}</h2><p>{text}</p></div>
      <div className="ec-help-actions">{children}</div>
    </section>
  );
}

/** Mobile-only bar that appears once the main buy button has scrolled out of view. */
export function DetailBuyBar({ watch, price, note, children }: { watch: RefObject<HTMLElement | null>; price: string; note?: string; children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const raf = useRef(0);
  useEffect(() => {
    const check = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const el = watch.current;
        if (!el) return;
        setVisible(el.getBoundingClientRect().bottom < 0);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); cancelAnimationFrame(raf.current); };
  }, [watch]);
  return (
    <div className={`ec-detail-buybar${visible ? " is-visible" : ""}`} aria-hidden={!visible} inert={!visible}>
      <div className="ec-detail-buybar-price"><strong>{price}</strong>{note && <span>{note}</span>}</div>
      {children}
    </div>
  );
}
