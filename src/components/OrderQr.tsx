import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';
import { Button } from './ui/button';
import { orderInvoice } from '@/lib/order-invoice';
import type { ConfirmedOrder } from '@/lib/types';

/** Invoice QR for one order, drawn only after the QR button is pressed. */
export function OrderQr({ order }: { order: ConfirmedOrder }) {
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);
  const payload = JSON.stringify(orderInvoice(order));
  useEffect(() => {
    if (!open) return;
    let live = true;
    setFailed(false);
    QRCode.toDataURL(payload, { errorCorrectionLevel: 'L', margin: 2, width: 480 })
      .then(url => { if (live) setSrc(url); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [open, payload]);
  return <>
    <Button size="sm" variant="outline" aria-expanded={open} onClick={() => setOpen(value => !value)}><QrCode className="h-3.5 w-3.5" />{open ? 'Hide QR' : 'QR'}</Button>
    {open && (failed
      ? <p className="text-xs text-destructive">This order is too large for a QR.</p>
      : src && <img src={src} alt={`Invoice QR for order ${order.orderNo ?? order.id}`} width={240} height={240} className="h-60 w-60 max-w-full rounded-md border bg-white" />)}
  </>;
}
