/** Topics on the Blog & nieuws hub, matched on an article's title, excerpt and slug. */
export type BlogTopicId = "kenteken" | "kopen" | "modellen" | "onderhoud" | "nieuws";
export type BlogTopic = { id: BlogTopicId; label: string };

export const BLOG_TOPICS: BlogTopic[] = [
  { id: "kenteken", label: "Kenteken & rijbewijs" },
  { id: "kopen", label: "Kopen & prijzen" },
  { id: "modellen", label: "Modellen & reviews" },
  { id: "onderhoud", label: "Onderhoud & accu" },
  { id: "nieuws", label: "Nieuws" },
];

const PATTERNS: Record<Exclude<BlogTopicId, "nieuws">, RegExp> = {
  kenteken: /kenteken|rijbewijs|l1e|l3e|rdw|verzeker|legaal|toegestaan|openbare weg|wet/,
  kopen: /kopen|prijs|kost|occasion|tweedehands|financ|lease|budget|aanbieding|actie|bezorg/,
  modellen: /review|test|vergel|versus|\bvs\b|ervaring|sur-?ron|talaria|e-?ride|79bike|altis|apexx|model/,
  onderhoud: /onderhoud|accu|batterij|laden|lader|ketting|band|rem|winter|opslag|tuning|upgrade|reparatie|werkplaats/,
};

type PostLike = { title: string; excerpt?: string | null; slug: string; category?: string | null };

export function postMatchesTopic(post: PostLike, topic: BlogTopicId): boolean {
  if (topic === "nieuws") return post.category === "nieuws";
  const text = `${post.title} ${post.excerpt ?? ""} ${post.slug.replace(/-/g, " ")}`.toLowerCase();
  return PATTERNS[topic].test(text);
}

/** Case- and accent-insensitive match of every search word against title and excerpt. */
export function postMatchesQuery(post: PostLike, query: string): boolean {
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = norm(`${post.title} ${post.excerpt ?? ""} ${post.slug.replace(/-/g, " ")}`);
  return words.every((w) => text.includes(w));
}
