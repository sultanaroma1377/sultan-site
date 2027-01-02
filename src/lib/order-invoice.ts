import type { ConfirmedOrder } from './types';
import { GATEWAY_FEE_LABEL } from './checkout-rules';

type InvoiceDiscount = { type: 'amount' | 'percent'; value: number };
export type OrderInvoice = {
  type: 'sultan.invoice';
  version: 1;
  customer: { name: string; phone: string; address: string };
  items: { sku: string; name: string; quantity: number; unitPrice: number; discount?: InvoiceDiscount }[];
  discount?: InvoiceDiscount;
  additionalCharges: { title: string; amount: number }[];
  taxRate: number;
};

/** The sultan.invoice payload for an order: sku is the stored product id, and the coupon saving is the order-level amount discount. */
export function orderInvoice(order: ConfirmedOrder): OrderInvoice {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = order.shippingCharge ?? 0;
  const fee = order.gatewayFee ?? 0;
  const discount = Math.max(0, Math.round((subtotal + shipping + fee - order.total) * 100) / 100);
  const a = order.address;
  return {
    type: 'sultan.invoice',
    version: 1,
    customer: { name: order.receiverName, phone: order.receiverPhone, address: `${a.line1}, ${a.city}, ${a.state} - ${a.pincode}, ${a.country ?? 'India'}` },
    items: order.items.map(item => ({ sku: item.productId, name: item.name, quantity: item.qty, unitPrice: item.price })),
    ...(discount > 0 ? { discount: { type: 'amount' as const, value: discount } } : {}),
    additionalCharges: [...(shipping > 0 ? [{ title: 'Delivery', amount: shipping }] : []), ...(fee > 0 ? [{ title: GATEWAY_FEE_LABEL, amount: fee }] : [])],
    taxRate: 0,
  };
}
