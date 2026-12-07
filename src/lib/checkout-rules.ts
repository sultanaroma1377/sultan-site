export const DELIVERY_COUNTRY = 'India';
export const SHIPPING_CHARGE = 80;

/** Keep every saved checkout destination inside the supported delivery country. */
export function normalizeIndiaAddress<T extends object>(address: T): T & { country: typeof DELIVERY_COUNTRY } {
  return { ...address, country: DELIVERY_COUNTRY };
}

/** Shipping is charged after the coupon discount, including when the discount covers the merchandise subtotal. */
export function checkoutTotal(subtotal: number, discount = 0): number {
  return Math.max(0, subtotal - discount) + SHIPPING_CHARGE;
}
