/** Shorten text to at most `max` characters, cutting at a word boundary and appending "…". */
export function truncateWords(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,.;:—–-]+$/, "") + "…";
}

/** Blog <title>: "Title | EWaves", or the bare title when that would exceed 60 characters. */
export function blogTitle(title: string): string {
  const withBrand = `${title} | EWaves`;
  return withBrand.length > 60 ? title : withBrand;
}
