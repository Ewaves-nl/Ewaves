/**
 * Reserving a motorcycle with a deposit: the customer pays this amount online and the rest
 * at pickup or delivery. Only for e-crossers and occasions; the shop settles the rest by hand.
 */
export const RESERVATION_DEPOSIT = 250;

/** Price of the full motorcycle the deposit reserves (incl. registration when chosen). */
export function reservedFullPrice(basePrice: number, withPlate: boolean | undefined, plateFee: number): number {
  return Math.round((basePrice + (withPlate ? plateFee : 0)) * 100) / 100;
}
