// Klarna "betalen in 3 termijnen" is only offered by Klarna up to a maximum
// order amount. Adjust this value to the limit shown in the Mollie dashboard.
export const KLARNA_INSTALMENTS_MAX_EUR = 6000;
export const KLARNA_MIN_EUR = 35;

export function klarnaInstalmentsAvailable(total: number): boolean {
  return total >= KLARNA_MIN_EUR && total <= KLARNA_INSTALMENTS_MAX_EUR;
}

type Money = { currency: string; value: string };
type Line = { totalAmount: Money; unitPrice: Money; quantity: number; vatAmount: Money; vatRate: string };

/** Make the sum of line totals exactly equal to the payment amount (in cents). */
export function balanceLines<T extends Line>(lines: T[], amount: number): T[] {
  const cents = (v: string) => Math.round(Number(v) * 100);
  const diff = Math.round(amount * 100) - lines.reduce((s, l) => s + cents(l.totalAmount.value), 0);
  if (diff === 0 || lines.length === 0) return lines;
  const last = lines[lines.length - 1];
  if (!last) return lines;
  const newTotal = (cents(last.totalAmount.value) + diff) / 100;
  const rate = Number(last.vatRate);
  const vat = Math.round((newTotal * rate * 100) / (100 + rate)) / 100;
  // A single-unit line can absorb the difference; otherwise add a rounding line.
  if (last.quantity === 1) {
    last.totalAmount = { ...last.totalAmount, value: newTotal.toFixed(2) };
    last.unitPrice = { ...last.unitPrice, value: newTotal.toFixed(2) };
    last.vatAmount = { ...last.vatAmount, value: vat.toFixed(2) };
    return lines;
  }
  const d = diff / 100;
  const dv = Math.round((d * rate * 100) / (100 + rate)) / 100;
  return [
    ...lines,
    {
      ...last,
      type: d < 0 ? "discount" : "surcharge",
      description: "Afronding",
      quantity: 1,
      unitPrice: { currency: "EUR", value: d.toFixed(2) },
      totalAmount: { currency: "EUR", value: d.toFixed(2) },
      vatAmount: { currency: "EUR", value: dv.toFixed(2) },
    } as T,
  ];
}
