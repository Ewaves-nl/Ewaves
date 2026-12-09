/** Payment methods that are active in the EWaves Mollie account, with the maximum order amount per method. */
export const ONLINE_METHODS = [
  { id: "ideal", label: "iDEAL | Wero", max: null },
  { id: "creditcard", label: "Creditcard", max: 10000 },
  { id: "klarna", label: "Klarna", max: 14000 },
  { id: "in3", label: "in3", max: 5000 },
  { id: "riverty", label: "Riverty", max: 2500 },
  { id: "paybybank", label: "Pay by Bank", max: null },
] as const;

export type OnlineMethod = (typeof ONLINE_METHODS)[number];

/** Splits the online methods into those offered at this total and those above their maximum. */
export function onlineMethodsFor(total: number): { available: OnlineMethod[]; unavailable: OnlineMethod[] } {
  const available: OnlineMethod[] = [];
  const unavailable: OnlineMethod[] = [];
  for (const m of ONLINE_METHODS) (m.max === null || total <= m.max ? available : unavailable).push(m);
  return { available, unavailable };
}

const METHOD_LABELS: Record<string, string> = {
  ideal: "iDEAL | Wero",
  wero: "iDEAL | Wero",
  creditcard: "Creditcard",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  klarna: "Klarna",
  in3: "in3",
  riverty: "Riverty",
  paybybank: "Pay by Bank",
  banktransfer: "Bankoverboeking",
  afspraak: "Betaling bij afspraak",
  mollie: "Online betalen (nog niet gekozen)",
};

export function methodLabel(method: string | null | undefined): string {
  if (!method) return "—";
  return METHOD_LABELS[method] ?? method;
}

/** Orders that are paid outside Mollie: bank transfer or payment at the appointment. */
export const MANUAL_METHODS = ["banktransfer", "afspraak"] as const;
export function isManualMethod(method: string | null | undefined): boolean {
  return method === "banktransfer" || method === "afspraak";
}

/** Methods where the customer is approved first and the money is collected later (capture). */
export function isPayLaterMethod(method: string | null | undefined): boolean {
  return method === "klarna" || method === "in3" || method === "riverty";
}
