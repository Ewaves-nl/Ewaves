import { ShieldCheck, Truck, RotateCcw, Star, Wrench } from "lucide-react";

/**
 * Compacte trust-rij met social proof + garantie-claims.
 * Te gebruiken onder hero, op productpagina, of in checkout.
 */
export function TrustStrip({ variant = "default" }: { variant?: "default" | "compact" }) {
  const items = [
    {
      icon: Star,
      title: "Google reviews",
      sub: "Echte klantbeoordelingen",
    },
    {
      icon: ShieldCheck,
      title: "Fabrieksgarantie",
      sub: "Op alle nieuwe modellen",
    },
    {
      icon: Wrench,
      title: "Eigen werkplaats",
      sub: "Snelle service in Heemstede",
    },
    {
      icon: Truck,
      title: "Persoonlijke bezorging",
      sub: "NL · BE · DE",
    },
    {
      icon: RotateCcw,
      title: "14 dagen bedenktijd",
      sub: "Niet goed? Geld terug",
    },
  ];

  if (variant === "compact") {
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground/70">
        {items.map((i) => (
          <div key={i.title} className="inline-flex items-center gap-1.5">
            <i.icon className="size-3.5 text-brand" />
            <span className="font-medium">{i.title}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {items.map((i) => (
        <div
          key={i.title}
          className="flex items-center gap-3 rounded-2xl border border-border bg-surface/60 backdrop-blur px-4 py-3"
        >
          <i.icon className="size-5 text-brand shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight truncate">{i.title}</div>
            <div className="text-[11px] text-foreground/55 leading-tight truncate">{i.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
