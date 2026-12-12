import { expect, test } from 'vitest';
import { orderInvoice } from './order-invoice';
import type { ConfirmedOrder } from './types';

const order: ConfirmedOrder = {
  id: 'o1', customerId: 'c1', status: 'pending', createdAt: 1, orderNo: 'WS000001',
  items: [{ productId: 'rose30', name: 'Rose 30ml', price: 200, qty: 2 }, { productId: 'oud50', name: 'Oud 50ml', price: 300, qty: 1 }],
  total: 730, shippingCharge: 80,
  address: { id: 'a', line1: '12 Market Road', city: 'Pune', state: 'MH', pincode: '411001', country: 'India' },
  receiverName: 'Amina', receiverPhone: '+919000000001',
};

test('order QR payload follows the sultan.invoice format with product ids as sku', () => {
  expect(orderInvoice(order)).toEqual({
    type: 'sultan.invoice', version: 1,
    customer: { name: 'Amina', phone: '+919000000001', address: '12 Market Road, Pune, MH - 411001, India' },
    items: [{ sku: 'rose30', name: 'Rose 30ml', quantity: 2, unitPrice: 200 }, { sku: 'oud50', name: 'Oud 50ml', quantity: 1, unitPrice: 300 }],
    discount: { type: 'amount', value: 50 },
    additionalCharges: [{ title: 'Delivery', amount: 80 }],
    taxRate: 0,
  });
});

test('an order without coupon or shipping has no discount and no extra charges', () => {
  const invoice = orderInvoice({ ...order, total: 700, shippingCharge: undefined as never });
  expect(invoice.discount).toBeUndefined();
  expect(invoice.additionalCharges).toEqual([]);
});
