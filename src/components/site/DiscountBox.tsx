import { useState } from "react";
import { Check, Loader2, Tag, X } from "lucide-react";
import type { AppliedDiscount } from "@/lib/use-discount";

/** Always-open discount code field; validation stays server-side via useDiscount. */
export function DiscountBox(props: {
  applied: AppliedDiscount | null;
  error: string | null;
  loading: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
  className?: string;
  id?: string;
}) {
  const [value, setValue] = useState("");
  const inputId = props.id ?? "discount-code";

  return (
    <div className={props.className} data-testid="discount-box">
      <label htmlFor={inputId} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
        <Tag className="size-4 text-brand" /> Kortingscode
      </label>
      {props.applied ? (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm" data-testid="discount-applied">
          <span className="flex items-center gap-2 text-green-600 dark:text-green-400 min-w-0">
            <Check className="size-4 shrink-0 self-start mt-0.5" />
            <span className="min-w-0 break-words leading-snug"><strong className="font-mono">{props.applied.code}</strong> toegepast – {props.applied.label}</span>
          </span>
          <button type="button" onClick={() => { setValue(""); props.onRemove(); }} aria-label="Kortingscode verwijderen" className="shrink-0 text-foreground/60 hover:text-brand">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => { e.preventDefault(); props.onApply(value); }}
          className="mt-2 space-y-2"
        >
          <div className="flex gap-2">
            <input
              id={inputId}
              value={value}
              onChange={(e) => setValue(e.target.value.toUpperCase())}
              maxLength={40}
              autoComplete="off"
              placeholder="BIJV. EWAVES10"
              aria-invalid={props.error ? true : undefined}
              className={`min-w-0 flex-1 bg-background border rounded-xl h-11 px-4 text-sm font-mono uppercase text-foreground placeholder:text-foreground/35 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30 ${
                props.error ? "border-red-500/60" : "border-foreground/20"
              }`}
            />
            <button
              type="submit"
              disabled={props.loading || !value.trim()}
              className="shrink-0 h-11 min-w-[7rem] px-4 rounded-xl bg-brand text-brand-foreground text-sm font-semibold uppercase tracking-wide hover:opacity-90 transition disabled:opacity-50 inline-flex items-center justify-center"
            >
              {props.loading ? <Loader2 className="size-4 animate-spin" /> : "Toepassen"}
            </button>
          </div>
          {props.error && <p className="text-xs text-red-500" role="alert">{props.error}</p>}
        </form>
      )}
    </div>
  );
}
