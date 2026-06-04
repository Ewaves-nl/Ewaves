import { useMemo, useState } from "react";

const steps = [
  {
    key: "age",
    label: "Leeftijd",
    options: ["12-15", "16-17", "18+"],
  },
  {
    key: "height",
    label: "Lengte",
    options: ["< 160 cm", "160-180 cm", "> 180 cm"],
  },
  {
    key: "budget",
    label: "Budget",
    options: ["< € 4.500", "€ 4.500 - € 6.000", "€ 6.000+"],
  },
  {
    key: "use",
    label: "Gebruik",
    options: ["Recreatief", "Crossbaan", "Enduro / offroad"],
  },
] as const;

type AnswerKey = (typeof steps)[number]["key"];

function recommend(answers: Partial<Record<AnswerKey, string>>) {
  if (answers.budget === "< € 4.500" || answers.age === "12-15") {
    return { name: "Sur-Ron Light Bee X", reason: "Wendbaar, licht en perfect voor instappers." };
  }
  if (answers.use === "Enduro / offroad" || answers.budget === "€ 6.000+") {
    return { name: "E-Ride Pro SR", reason: "Krachtig en gebouwd voor veeleisend offroad gebruik." };
  }
  return { name: "Talaria Sting R MX4", reason: "Beste balans tussen vermogen, comfort en prijs." };
}

export function Finder() {
  const [answers, setAnswers] = useState<Partial<Record<AnswerKey, string>>>({});
  const done = steps.every((s) => answers[s.key]);
  const result = useMemo(() => (done ? recommend(answers) : null), [done, answers]);

  return (
    <section className="relative py-28 lg:py-40 bg-surface overflow-hidden">
      <div className="pointer-events-none absolute -right-40 top-20 h-[30rem] w-[30rem] rounded-full blur-[140px] opacity-15 bg-neon" />
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-neon mb-4">Keuzehulp</p>
          <h2 className="font-display text-4xl lg:text-6xl font-semibold leading-tight text-balance">
            Vind jouw perfecte motor.
          </h2>
          <p className="mt-5 text-foreground/60 max-w-xl">
            Beantwoord vier vragen en wij selecteren de motor die het beste bij jou past.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-3 space-y-8">
            {steps.map((s, i) => (
              <div key={s.key}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="size-7 rounded-full border border-border flex items-center justify-center text-xs text-foreground/60">
                    {i + 1}
                  </span>
                  <span className="text-sm uppercase tracking-wider text-foreground/70">{s.label}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {s.options.map((opt) => {
                    const active = answers[s.key] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => setAnswers((a) => ({ ...a, [s.key]: opt }))}
                        className={`h-11 px-5 rounded-full border text-sm transition-all ${
                          active
                            ? "bg-neon text-neon-foreground border-neon glow-neon"
                            : "border-border bg-background hover:border-neon/50"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-3xl border border-border bg-background p-8 min-h-[280px] flex flex-col">
              <div className="text-xs uppercase tracking-[0.3em] text-foreground/50 mb-4">
                Onze aanbeveling
              </div>
              {result ? (
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-3xl font-semibold text-neon text-glow">
                      {result.name}
                    </h3>
                    <p className="mt-4 text-foreground/70 leading-relaxed">{result.reason}</p>
                  </div>
                  <button className="mt-8 h-12 rounded-full bg-neon text-neon-foreground font-semibold hover:opacity-90 transition">
                    Bekijk motor
                  </button>
                </div>
              ) : (
                <p className="text-foreground/50 text-sm">
                  Beantwoord de vragen om je persoonlijke aanbeveling te zien.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
