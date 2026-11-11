import { ShieldCheck, Truck, RotateCcw, Star, Wrench } from "lucide-react";

/** Compact trust row (social proof + guarantees) in the shared black-orange style. */
export function TrustStrip({ variant = "default" }: { variant?: "default" | "compact" }) {
  const items = [
    { icon: Star, title: "Google reviews", sub: "Echte klantbeoordelingen" },
    { icon: ShieldCheck, title: "Fabrieksgarantie", sub: "Op alle nieuwe modellen" },
    { icon: Wrench, title: "Eigen werkplaats", sub: "Snelle service in Heemstede" },
    { icon: Truck, title: "Persoonlijke bezorging", sub: "NL · BE · DE" },
    { icon: RotateCcw, title: "14 dagen bedenktijd", sub: "Niet goed? Geld terug" },
  ];

  if (variant === "compact") {
    return (
      <div className="ec-trust-row">
        {items.map((i) => (
          <span key={i.title}><i.icon aria-hidden="true" />{i.title}</span>
        ))}
      </div>
    );
  }

  return (
    <div className="ec-trust">
      {items.map((i) => (
        <div key={i.title}>
          <i.icon aria-hidden="true" />
          <div className="min-w-0"><b>{i.title}</b><small>{i.sub}</small></div>
        </div>
      ))}
    </div>
  );
}
