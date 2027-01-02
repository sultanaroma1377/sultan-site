import { expect, test } from 'vitest';
import { orderPriceDetails, orderPricingSnapshot } from './order-details';
import type { ConfirmedOrder } from './types';

const order: ConfirmedOrder = {
  id: 'o1', customerId: 'c1', status: 'pending', createdAt: 1,
  items: [{ productId: 'rose30', name: 'Rose 30ml', price: 250, qty: 2 }],
  total: 530, shippingCharge: 80,
  address: { id: 'a', line1: '12 Market Road', city: 'Pune', state: 'MH', pincode: '411001' },
  receiverName: 'Amina', receiverPhone: '+919000000001',
};

test('snapshots a percentage coupon and its actual rupee saving at purchase', () => {
  const coupon = { code: 'MISK10', kind: 'percent' as const, discount: 10, minAmount: 300 };
  const snapshot = orderPricingSnapshot(500, coupon);
  coupon.discount = 20;
  expect(snapshot).toEqual({ subtotal: 500, discountAmount: 50, coupon: { code: 'MISK10', kind: 'percent', value: 10 } });
  expect(orderPriceDetails({ ...order, ...snapshot })).toEqual({ subtotal: 500, shipping: 80, discount: 50, coupon: snapshot.coupon, couponRecorded: true });
});

test('an amount coupon cannot discount more than the items subtotal', () => {
  expect(orderPricingSnapshot(100, { code: 'FREE', discount: 150, minAmount: 0 })).toEqual({ subtotal: 100, discountAmount: 100, coupon: { code: 'FREE', kind: 'amount', value: 150 } });
});

test('new orders without a valid coupon explicitly record zero discount and no coupon', () => {
  const snapshot = orderPricingSnapshot(500);
  expect(snapshot).toEqual({ subtotal: 500, discountAmount: 0 });
  expect(orderPriceDetails({ ...order, ...snapshot, total: 580 })).toEqual({ subtotal: 500, shipping: 80, discount: 0, coupon: undefined, couponRecorded: true });
});

test('older orders show the actual saving without inventing a coupon name', () => {
  expect(orderPriceDetails(order)).toEqual({ subtotal: 500, shipping: 80, discount: 50, coupon: undefined, couponRecorded: false });
});

test('older orders without shipping do not gain the current shipping fee', () => {
  const { shippingCharge: _shipping, ...older } = order;
  expect(orderPriceDetails({ ...older, total: 500 })).toEqual({ subtotal: 500, shipping: 0, discount: 0, coupon: undefined, couponRecorded: false });
});
test('an order paid by Razorpay link keeps its gateway fee separate from the discount', () => {
  const paid = { ...order, ...orderPricingSnapshot(500), gatewayFee: 11.8, total: 591.8 };
  expect(orderPriceDetails(paid)).toEqual({ subtotal: 500, shipping: 80, discount: 0, coupon: undefined, couponRecorded: true, gatewayFee: 11.8 });
});
