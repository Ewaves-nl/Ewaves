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
      <label htmlFor={inputId} className="ec-discount-label">
        <Tag aria-hidden="true" /> Kortingscode
      </label>
      {props.applied ? (
        <div className="ec-discount-applied" data-testid="discount-applied">
          <span>
            <Check aria-hidden="true" />
            <span><strong>{props.applied.code}</strong> toegepast – {props.applied.label}</span>
          </span>
          <button type="button" onClick={() => { setValue(""); props.onRemove(); }} aria-label="Kortingscode verwijderen">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); props.onApply(value); }}>
          <div className="ec-discount-row">
            <input
              id={inputId}
              value={value}
              onChange={(e) => setValue(e.target.value.toUpperCase())}
              maxLength={40}
              autoComplete="off"
              placeholder="BIJV. EWAVES10"
              aria-invalid={props.error ? true : undefined}
              className="ec-field"
            />
            <button type="submit" disabled={props.loading || !value.trim()} className="ec-action">
              <span>{props.loading ? <Loader2 className="animate-spin" aria-label="Bezig" /> : "Toepassen"}</span>
            </button>
          </div>
          {props.error && <p className="ec-discount-error" role="alert">{props.error}</p>}
        </form>
      )}
    </div>
  );
}
