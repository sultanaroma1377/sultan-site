// Razorpay Standard Checkout popup, opened with the public key only (no server code, so it also works on the Netlify copy).
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

type RazorpayOptions = {
  key: string; amount: number; currency: 'INR'; name: string;
  prefill: { name?: string; email?: string; contact?: string };
  handler: (response: { razorpay_payment_id?: string }) => void;
  modal: { ondismiss: () => void };
};
type RazorpayInstance = { open: () => void; on: (event: 'payment.failed', cb: (r: { error?: { description?: string } }) => void) => void };
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => RazorpayInstance } }

/** The public Razorpay key of this copy of the site, or '' when it has none. */
export function razorpayKeyId(): string {
  const key = (import.meta.env['VITE_RAZORPAY_KEY_ID'] as string | undefined)?.trim() ?? '';
  return /^rzp_(test|live)_[A-Za-z0-9]+$/.test(key) ? key : '';
}

let loading: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = SCRIPT; el.async = true;
    el.onload = () => (window.Razorpay ? resolve() : reject(new Error('Razorpay did not load')));
    el.onerror = () => { el.remove(); reject(new Error('Razorpay did not load')); };
    document.head.appendChild(el);
  }).catch((error) => { loading = null; throw error; });
  return loading;
}

export type PaymentResult = { paymentId: string } | { cancelled: true };

/** Opens the popup for a fixed amount in paise; resolves with the payment ID on success, or cancelled when the customer closes it. */
export async function payWithRazorpay(input: { amountPaise: number; name?: string; email?: string; contact?: string }): Promise<PaymentResult> {
  const key = razorpayKeyId();
  if (!key) throw new Error('Online payment is not set up yet. Please contact us to place your order.');
  try { await loadScript(); } catch { throw new Error('Could not open the payment window. Check your connection and try again.'); }
  return new Promise<PaymentResult>((resolve) => {
    const rzp = new window.Razorpay!({
      key, amount: input.amountPaise, currency: 'INR', name: 'Sultan Al Misk',
      prefill: { name: input.name, email: input.email, contact: input.contact },
      handler: (response) => resolve(response.razorpay_payment_id ? { paymentId: response.razorpay_payment_id } : { cancelled: true }),
      modal: { ondismiss: () => resolve({ cancelled: true }) },
    });
    rzp.open();
  });
}
