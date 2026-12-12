import type { ConfirmedOrder } from '@/lib/types';
import { orderPriceDetails } from '@/lib/order-details';

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export function OrderPriceDetails({ order }: { order: ConfirmedOrder }) {
  const { subtotal, shipping, discount, coupon, couponRecorded } = orderPriceDetails(order);
  return <section aria-label="Order price breakdown" className="mt-4 space-y-3 border-t pt-4 text-sm">
    <dl className="space-y-2">
      <div className="flex justify-between gap-3"><dt>Items subtotal</dt><dd className="shrink-0">{money(subtotal)}</dd></div>
      <div className="flex justify-between gap-3"><dt>Coupon applied</dt><dd className="min-w-0 break-words text-right font-medium">{coupon ? coupon.code : couponRecorded ? 'None' : 'Not recorded for this older order'}</dd></div>
      {coupon && <div className="flex justify-between gap-3"><dt>Coupon offer</dt><dd className="shrink-0">{coupon.kind === 'percent' ? `${coupon.value}% off` : `${money(coupon.value)} off`}</dd></div>}
      <div className="flex justify-between gap-3"><dt>Discount amount</dt><dd className={`shrink-0 ${discount > 0 ? 'font-medium text-primary' : ''}`}>{discount > 0 ? '−' : ''}{money(discount)}</dd></div>
      <div className="flex justify-between gap-3"><dt>Shipping</dt><dd className="shrink-0">{money(shipping)}</dd></div>
      <div className="flex justify-between gap-3 border-t pt-3 text-base font-semibold"><dt>Total</dt><dd className="shrink-0">{money(order.total)}</dd></div>
    </dl>
  </section>;
}