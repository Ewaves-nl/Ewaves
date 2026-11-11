import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export type Testimonial = {
  id: string;
  name: string;
  location: string | null;
  rating: number;
  quote: string;
  product_ref: string | null;
};

const GOOGLE_URL = "https://www.google.com/search?q=ewaves+heemstede";

export function ReviewsSection({ initial }: { initial?: Testimonial[] | null } = {}) {
  const [items, setItems] = useState<Testimonial[] | null>(initial ?? null);

  useEffect(() => {
    if (initial) return;
    supabase
      .from("testimonials")
      .select("id,name,location,rating,quote,product_ref")
      .eq("is_visible", true)
      .order("sort_order")
      .limit(6)
      .then(({ data }) => setItems((data as Testimonial[]) ?? []));
  }, [initial]);

  // Only real, imported Google reviews are shown — never placeholders.
  if (!items || items.length === 0) return null;

  const avg =
    Math.round((items.reduce((a, r) => a + (r.rating || 0), 0) / items.length) * 10) / 10;

  return (
    <section className="ec-overview ec-section" aria-labelledby="reviews-heading">
      <div className="ec-container">
        <div className="ec-section-head">
          <div>
            <p className="ec-eyebrow">Wat klanten zeggen</p>
            <h2 id="reviews-heading">Echte reviews van klanten op <span>Google</span>.</h2>
          </div>
          <div className="ec-section-links">
            <a href={GOOGLE_URL} target="_blank" rel="noopener noreferrer" className="ec-rating" aria-label="Bekijk Google-reviews van EWaves">
              <Stars count={5} />
              <span>
                <strong>{avg.toFixed(1)} / 5 · Google ({items.length})</strong>
                <small>Lees alle reviews →</small>
              </span>
            </a>
          </div>
        </div>

        <div className="ec-review-grid">
          {items.map((r) => (
            <figure key={r.id} className="ec-review">
              <Quote aria-hidden="true" />
              <blockquote>"{r.quote}"</blockquote>
              <div className="ec-review-foot">
                <figcaption>
                  <b>{r.name}</b>
                  {(r.product_ref || r.location) && <span>{r.product_ref ?? r.location}</span>}
                </figcaption>
                <span aria-label={`${r.rating} van 5 sterren`}><Stars count={r.rating} /></span>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="ec-stars" aria-hidden="true">
      {Array.from({ length: Math.max(0, Math.min(5, count)) }).map((_, i) => <Star key={i} />)}
    </span>
  );
}
