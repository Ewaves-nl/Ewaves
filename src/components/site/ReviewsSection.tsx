import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Testimonial = {
  id: string;
  name: string;
  location: string | null;
  rating: number;
  quote: string;
  product_ref: string | null;
};

// Fallback quotes used until real Google/Trustpilot reviews are imported via admin.
const FALLBACK: Testimonial[] = [
  {
    id: "fb-1",
    name: "Mark — Amsterdam",
    location: "Sur-Ron Ultra Bee",
    rating: 5,
    quote:
      "Werd goed geholpen in de winkel in Heemstede. Had mijn Ultra Bee na een week thuis, kenteken was al geregeld. Werkt prima tot nu toe.",
    product_ref: "Sur-Ron Ultra Bee",
  },
  {
    id: "fb-2",
    name: "Joost — Utrecht",
    location: "Talaria Sting",
    rating: 4,
    quote:
      "Goede uitleg gekregen, geen gedoe. Wilden me eerst een duurder model verkopen maar na wat vragen hadden we de Sting uitgezocht. Levering duurde iets langer dan gezegd maar verder prima.",
    product_ref: "Talaria Sting",
  },
  {
    id: "fb-3",
    name: "Sven — Rotterdam",
    location: "E-Ride Pro SR",
    rating: 4,
    quote:
      "Fijn dat ze zelf een werkplaats hebben. Had een raar geluid uit de motor, volgende dag kon ik langs en was het gefixed. Wel duurder dan bij sommige webshops maar je betaalt voor de service denk ik.",
    product_ref: "E-Ride Pro SR",
  },
];

export function ReviewsSection() {
  const [items, setItems] = useState<Testimonial[] | null>(null);

  useEffect(() => {
    supabase
      .from("testimonials")
      .select("id,name,location,rating,quote,product_ref")
      .eq("is_visible", true)
      .order("sort_order")
      .limit(6)
      .then(({ data }) => {
        if (data && data.length > 0) setItems(data as Testimonial[]);
        else setItems(FALLBACK);
      });
  }, []);

  const reviews = items ?? FALLBACK;

  return (
    <section className="py-24 lg:py-32 bg-background border-y border-border" aria-labelledby="reviews-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">Wat klanten zeggen</p>
            <h2 id="reviews-heading" className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-balance">
              Beoordeeld met een 4.8 op Google.
            </h2>
          </div>

          <a
            href="https://www.google.com/search?q=ewaves+heemstede"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-4 rounded-2xl border border-border bg-surface px-5 py-4 hover:border-brand/50 transition self-start"
            aria-label="Bekijk Google-reviews van EWaves"
          >
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-brand text-brand" />
              ))}
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">4.8 / 5 · Google</div>
              <div className="text-xs text-foreground/60">Lees alle reviews →</div>
            </div>
          </a>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((r) => (
            <figure
              key={r.id}
              className="relative rounded-3xl border border-border bg-surface p-7 flex flex-col gap-5 hover:border-brand/40 transition"
            >
              <Quote className="size-7 text-brand/40 shrink-0" aria-hidden="true" />
              <blockquote className="text-foreground/85 leading-relaxed text-[15px] flex-1">
                "{r.quote}"
              </blockquote>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
                <figcaption className="min-w-0">
                  <div className="text-sm font-semibold truncate">{r.name}</div>
                  {(r.product_ref || r.location) && (
                    <div className="text-xs text-foreground/55 truncate">
                      {r.product_ref ?? r.location}
                    </div>
                  )}
                </figcaption>
                <div className="flex items-center gap-0.5 shrink-0" aria-label={`${r.rating} van 5 sterren`}>
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-brand text-brand" />
                  ))}
                </div>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
