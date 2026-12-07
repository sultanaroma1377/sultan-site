/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { checkoutTotal, DELIVERY_COUNTRY, normalizeIndiaAddress, SHIPPING_CHARGE } from './checkout-rules';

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
