/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { checkoutTotal, couponDiscount, findCoupon, DELIVERY_COUNTRY, normalizeIndiaAddress, SHIPPING_CHARGE } from './checkout-rules';

test('checkout addresses are always normalized to India', () => {
  expect(DELIVERY_COUNTRY).toBe('India');
  expect(normalizeIndiaAddress({ id: 'a', line1: 'Home', country: 'Canada' })).toEqual({ id: 'a', line1: 'Home', country: 'India' });
});

test('checkout adds exactly ₹80 shipping after the coupon discount', () => {
  expect(SHIPPING_CHARGE).toBe(80);
  expect(checkoutTotal(500, 50)).toBe(530);
});

test('shipping remains ₹80 when a coupon covers the full merchandise subtotal', () => {
  expect(checkoutTotal(100, 150)).toBe(80);
});

test('an amount coupon takes its rupee value off; a percentage coupon takes that share of the subtotal', () => {
  expect(couponDiscount({ discount: 50 }, 500)).toBe(50);
  expect(couponDiscount({ discount: 50, kind: 'amount' }, 500)).toBe(50);
  expect(couponDiscount({ discount: 10, kind: 'percent' }, 500)).toBe(50);
  expect(couponDiscount({ discount: 150, kind: 'percent' }, 500)).toBe(500);
  expect(couponDiscount(undefined, 500)).toBe(0);
});

test('a coupon applies only when the code matches and the minimum purchase is reached', () => {
  const coupons = [{ code: 'MISK10', minAmount: 300, discount: 10, kind: 'percent' as const }];
  expect(findCoupon(coupons, ' misk10 ', 300)?.code).toBe('MISK10');
  expect(findCoupon(coupons, 'MISK10', 299)).toBeUndefined();
  expect(findCoupon(coupons, 'OTHER', 500)).toBeUndefined();
  expect(findCoupon(coupons, '', 500)).toBeUndefined();
});

import { gatewayFee, payableTotal, razorpayOn, toPaise } from './checkout-rules';

test('the gateway fee is 2.36% of the subtotal rounded to 2 decimal places', () => {
  expect(gatewayFee(1000)).toBe(23.6);
  expect(gatewayFee(499)).toBe(11.78);
  expect(gatewayFee(0)).toBe(0);
});

test('the fee is added to the payable total only when Razorpay is on', () => {
  expect(payableTotal(1000, 100, true)).toBe(1003.6);
  expect(payableTotal(1000, 100, false)).toBe(980);
});

test('Razorpay counts as on only when the checkbox is ticked', () => {
  expect(razorpayOn({ razorpayEnabled: true })).toBe(true);
  expect(razorpayOn({ razorpayEnabled: false })).toBe(false);
  expect(razorpayOn({})).toBe(false);
  expect(razorpayOn(null)).toBe(false);
});

test('the popup amount is the final payable total in paise', () => {
  expect(toPaise(1102.58)).toBe(110258);
  expect(toPaise(payableTotal(499, 0, true))).toBe(59078);
  expect(toPaise(0.1 + 0.2)).toBe(30);
});
