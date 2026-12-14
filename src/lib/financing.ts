import { ONLINE_METHODS } from "./payment-methods";
import { klarnaInstalmentsAvailable, KLARNA_INSTALMENTS_MAX_EUR } from "./klarna";

/** Pay-in-3 options at this total (in3 and Klarna), with the amount per instalment. */
export function instalmentOptions(total: number): { per: number; methods: string[] } | null {
  const in3Max = ONLINE_METHODS.find((m) => m.id === "in3")?.max ?? 0;
  const methods = [
    ...(total > 0 && total <= in3Max ? ["in3"] : []),
    ...(klarnaInstalmentsAvailable(total) ? ["Klarna"] : []),
  ];
  return methods.length ? { per: Math.ceil((total / 3) * 100) / 100, methods } : null;
}

/** Highest total for which paying in three instalments is offered online. */
export const INSTALMENTS_MAX = Math.max(ONLINE_METHODS.find((m) => m.id === "in3")?.max ?? 0, KLARNA_INSTALMENTS_MAX_EUR);
