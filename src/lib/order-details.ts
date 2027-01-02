import type { ConfirmedOrder } from './types';
import { couponDiscount, type CouponRule } from './checkout-rules';

/** Snapshot only the coupon validated at purchase, not the customer's unverified input. */
export function orderPricingSnapshot(subtotal: number, coupon?: CouponRule) {
  return {
    subtotal,
    discountAmount: Math.min(subtotal, couponDiscount(coupon, subtotal)),
    ...(coupon ? { coupon: { code: coupon.code.trim(), kind: coupon.kind ?? 'amount', value: Math.max(0, Number(coupon.discount) || 0) } } : {}),
  };
}

/** Old orders retain their real totals; never guess a missing historical coupon from today's catalog. */
export function orderPriceDetails(order: ConfirmedOrder) {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = order.shippingCharge ?? 0;
  const fee = order.gatewayFee ?? 0;
  const discount = Math.max(0, Math.round((subtotal + shipping + fee - order.total) * 100) / 100);
  return { subtotal, shipping, discount, coupon: order.coupon, couponRecorded: order.discountAmount !== undefined, ...(order.gatewayFee !== undefined ? { gatewayFee: fee } : {}) };
}