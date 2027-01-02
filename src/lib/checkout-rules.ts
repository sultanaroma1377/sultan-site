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

export type CouponRule = { code: string; minAmount: number; discount: number; kind?: 'amount' | 'percent' };

/** Rupees a coupon takes off: a flat amount, or a percentage (at most 100%) of the merchandise subtotal, rounded to the rupee. */
export function couponDiscount(coupon: Pick<CouponRule, 'discount' | 'kind'> | undefined, subtotal: number): number {
  if (!coupon) return 0;
  const value = Math.max(0, Number(coupon.discount) || 0);
  return coupon.kind === 'percent' ? Math.round(subtotal * Math.min(100, value) / 100) : value;
}

/** The coupon matching a typed code (any letter case) whose minimum purchase the subtotal reaches. */
export function findCoupon<T extends CouponRule>(coupons: T[], code: string, subtotal: number): T | undefined {
  const wanted = code.trim().toLowerCase();
  if (!wanted) return undefined;
  return coupons.find(c => c.code.trim().toLowerCase() === wanted && subtotal >= Number(c.minAmount));
}


export const GATEWAY_FEE_LABEL = 'Payment Gateway Fee (2.36%)';
const paise = (value: number) => Math.round(value * 100) / 100;

/** 2.36% of the items subtotal, rounded to 2 decimal places. */
export function gatewayFee(subtotal: number): number {
  return Math.round(Math.max(0, subtotal) * 236 / 100) / 100;
}

/** Razorpay popup payment is on when the shop has ticked the Razorpay checkbox in Admin → Payment. */
export function razorpayOn(site: { razorpayEnabled?: boolean } | null | undefined): boolean {
  return site?.razorpayEnabled === true;
}

/** Rupees to the paise amount the Razorpay popup locks. */
export function toPaise(total: number): number {
  return Math.round(total * 100);
}

/** What the customer pays: the usual total, plus the gateway fee only when Razorpay is on. */
export function payableTotal(subtotal: number, discount: number, withGatewayFee: boolean): number {
  return paise(checkoutTotal(subtotal, discount) + (withGatewayFee ? gatewayFee(subtotal) : 0));
}
