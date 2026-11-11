import { useState } from "react";
import { Check, Loader2, Tag, X } from "lucide-react";
import type { AppliedDiscount } from "@/lib/use-discount";

export function DiscountBox(props: {
  applied: AppliedDiscount | null;
  error: string | null;
  loading: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  if (props.applied) {
    return (
      <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm" data-testid="discount-applied">
        <span className="flex items-center gap-2 text-green-600 dark:text-green-400 min-w-0">
          <Check className="size-4 shrink-0" />
          <span className="truncate"><strong className="font-mono">{props.applied.code}</strong> toegepast – {props.applied.label}</span>
        </span>
        <button type="button" onClick={props.onRemove} aria-label="Kortingscode verwijderen" className="shrink-0 text-foreground/60 hover:text-brand">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-5">
      {!open && !props.error ? (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm text-foreground/70 hover:text-brand">
          <Tag className="size-4 text-brand" /> Heb je een kortingscode?
        </button>
      ) : (
        <form
          onSubmit={(e) => { e.preventDefault(); props.onApply(value); }}
          className="space-y-2"
        >
          <label htmlFor="discount-code" className="block text-xs uppercase tracking-wider text-foreground/60">Kortingscode</label>
          <div className="flex gap-2">
            <input
              id="discount-code"
              value={value}
              onChange={(e) => setValue(e.target.value.toUpperCase())}
              maxLength={40}
              autoComplete="off"
              placeholder="BIJV. EWAVES10"
              className="min-w-0 flex-1 bg-background border border-border rounded-xl h-11 px-4 font-mono uppercase focus:border-brand outline-none"
            />
            <button
              type="submit"
              disabled={props.loading || !value.trim()}
              className="shrink-0 h-11 px-4 rounded-xl bg-brand text-brand-foreground text-sm font-semibold uppercase tracking-wide hover:opacity-90 transition disabled:opacity-50"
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
