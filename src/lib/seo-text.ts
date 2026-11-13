/** Shorten text to at most `max` characters, cutting at a word boundary and appending "…". */
export function truncateWords(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,.;:—–-]+$/, "") + "…";
}

/**
 * Blog <title>: the separate SEO title when set, else the article title. "… | EWaves" is appended
 * when it fits in 60 characters; otherwise the bare title, cut at a word boundary if still too long.
 */
export function blogTitle(title: string, seoTitle?: string | null): string {
  const base = (seoTitle?.trim() || title).replace(/\s+/g, " ").trim();
  const withBrand = `${base} | EWaves`;
  if (withBrand.length <= 60) return withBrand;
  return base.length <= 60 ? base : truncateWords(base, 60);
}
