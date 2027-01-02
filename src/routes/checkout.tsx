import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { store, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { optionalWhatsapp, previousReceivers } from "@/lib/customer-rules";
import { checkoutCustomer, latestCoupons } from "@/lib/browser-api";
import { flushCustomerChanges, refreshCustomer } from "@/lib/customer-sync";
import { toast } from "sonner";
import { payWithRazorpay, razorpayKeyId } from "@/lib/razorpay-checkout";
import { supabase } from "@/integrations/supabase/client";
import type { Address, ConfirmedOrder, Coupon } from "@/lib/types";
import { couponDiscount, findCoupon, gatewayFee, payableTotal, razorpayOn, toPaise, DELIVERY_COUNTRY, GATEWAY_FEE_LABEL, normalizeIndiaAddress, SHIPPING_CHARGE } from "@/lib/checkout-rules";

const rupees = (value: number) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({ meta: [
    { title: "Checkout — SULTAN AL MISK" },
    { name: "description", content: "Confirm delivery details for your SULTAN AL MISK order." },
    { property: "og:title", content: "Checkout — SULTAN AL MISK" },
    { property: "og:description", content: "Confirm delivery details for your perfume order." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function CheckoutPage() {
  const current = useStore((s) => s.customers.find((c) => c.id === s.currentCustomerId) ?? null);
  const orders = useStore(s => s.orders);
  const savedReceivers = previousReceivers(orders, current?.id ?? "");
  const [busy, setBusy] = useState(false);
  const products = useStore((s) => s.products);
  const coupons = useStore((s) => s.coupons);
  const nav = useNavigate();
  const [step, setStep] = useState<"address" | "receiver" | "done">("address");
  const [selectedAddrId, setSelectedAddrId] = useState<string | null>(current?.addresses[0]?.id ?? null);
  const [newAddr, setNewAddr] = useState<Omit<Address, "id">>({ line1: "", pincode: "", state: "", city: "", country: DELIVERY_COUNTRY });
  const [showNewAddr, setShowNewAddr] = useState((current?.addresses.length ?? 0) === 0);
  const [receiver, setReceiver] = useState({ name: "", phone: "", whatsapp: "" });
  const [couponCode, setCouponCode] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [liveCoupons, setLiveCoupons] = useState<Coupon[] | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const payLink = useStore((s) => razorpayOn(s.site));
  const [unsaved, setUnsaved] = useState<{ paymentId: string; request: Parameters<typeof checkoutCustomer>[0]["data"] } | null>(null);
  const [placed, setPlaced] = useState<ConfirmedOrder | null>(null);

  const items = useMemo(
    () =>
      current?.cart
        .filter((i) => !i.savedForLater)
        .map((i) => {
          const p = products.find((p) => p.id === i.productId);
          return { productId: i.productId, qty: i.qty, name: p?.name ?? "", price: p?.price ?? 0 };
        }) ?? [],
    [current, products],
  );

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const appliedCoupon = findCoupon(liveCoupons ?? coupons, appliedCode, subtotal);
  const discount = Math.min(subtotal, couponDiscount(appliedCoupon, subtotal));
  const fee = gatewayFee(subtotal);
  const total = payableTotal(subtotal, discount, payLink);

  const applyCoupon = async () => {
    const code = couponCode.trim();
    if (!code || checkingCoupon) return;
    setCheckingCoupon(true);
    try {
      const fresh = await latestCoupons();
      setLiveCoupons(fresh);
      if (findCoupon(fresh, code, subtotal)) { setAppliedCode(code); setCouponMsg(""); }
      else {
        setAppliedCode("");
        const sameCode = fresh.find(c => c.code.trim().toLowerCase() === code.toLowerCase());
        setCouponMsg(sameCode ? `This coupon needs a purchase of at least ₹${Number(sameCode.minAmount).toLocaleString("en-IN")}.` : "This coupon code is not valid.");
      }
    } catch { setAppliedCode(""); setCouponMsg("Could not check the coupon. Try again."); }
    finally { setCheckingCoupon(false); }
  };

  if (!current) return <div className="p-12 text-center">Please login.</div>;

  async function lookupPin(pin: string) {
    setNewAddr((d) => ({ ...d, pincode: pin }));
    if (pin.length === 6) {
      try {
        const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const j = await r.json();
        const po = j?.[0]?.PostOffice?.[0];
        if (po) setNewAddr((d) => ({ ...d, pincode: pin, state: po.State, city: po.District }));
      } catch {}
    }
  }

  const finish = async (request: Parameters<typeof checkoutCustomer>[0]["data"]) => {
    const order = await checkoutCustomer({ data: request });
    setUnsaved(null);
    setPlaced(order);
    await refreshCustomer().catch(() => {});
    setStep("done");
  };
  const retrySave = async () => {
    if (!unsaved || busy) return;
    setBusy(true);
    try { await finish(unsaved.request); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Order could not be saved"); }
    finally { setBusy(false); }
  };

  const confirm = async () => {
    const selectedAddress = showNewAddr ? { id: crypto.randomUUID(), ...newAddr } : current.addresses.find(a => a.id === selectedAddrId);
    if (!selectedAddress || busy) return;
    const address = normalizeIndiaAddress(selectedAddress);
    setBusy(true);
    try {
      await flushCustomerChanges();
      const request = { address, receiverName: receiver.name, receiverPhone: receiver.phone, receiverWhatsapp: receiver.whatsapp, couponCode: appliedCoupon ? appliedCode : "" };
      if (!payLink) { await finish(request); return; }
      const email = (await supabase.auth.getSession()).data.session?.user.email;
      const paid = await payWithRazorpay({ amountPaise: toPaise(total), name: receiver.name, email, contact: receiver.phone });
      if ("cancelled" in paid) { toast.error("Payment was not completed. Your order has not been placed."); return; }
      const paidRequest = { ...request, razorpayPaymentId: paid.paymentId };
      // The money has been taken: keep the payment so saving the order can be retried without paying twice.
      try { await finish(paidRequest); }
      catch (error) { setUnsaved({ paymentId: paid.paymentId, request: paidRequest }); throw error; }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Order could not be placed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen">
      <UserHeader />
      <div className="mx-auto max-w-2xl px-4 py-12 md:px-6">
        <h1 className="font-serif text-4xl">Checkout</h1>

        {step === "address" && (
          <div className="mt-8 space-y-6">
            <h2 className="font-serif text-2xl">Delivery address</h2>
            {current.addresses.length > 0 && (
              <div className="space-y-2">
                {current.addresses.map((a) => (
                  <label key={a.id} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${selectedAddrId === a.id && !showNewAddr ? "border-primary bg-secondary/40" : ""}`}>
                    <input type="radio" name="addr" checked={selectedAddrId === a.id && !showNewAddr} onChange={() => { setSelectedAddrId(a.id); setShowNewAddr(false); }} />
                    <div className="text-sm">
                      <div>{a.line1}</div>
                      <div className="text-muted-foreground">{a.city}, {a.state} - {a.pincode}, {a.country ?? DELIVERY_COUNTRY}</div>
                    </div>
                  </label>
                ))}
                <button onClick={() => setShowNewAddr(!showNewAddr)} className="text-sm text-primary hover:underline">
                  {showNewAddr ? "Use saved address" : "+ Add new address"}
                </button>
              </div>
            )}
            {showNewAddr && (
              <div className="space-y-2 rounded-md border p-3">
                <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="Flat no., building, area" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} />
                <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="Pincode" value={newAddr.pincode} onChange={(e) => lookupPin(e.target.value)} />
                <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} />
                <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                <label className="block text-sm">Country<input aria-label="Country" className="mt-1 w-full rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground" value={DELIVERY_COUNTRY} readOnly aria-readonly="true" /></label>
                <p className="text-xs text-muted-foreground">Delivery is currently available only in India.</p>
              </div>
            )}
            <Button onClick={() => setStep("receiver")} disabled={showNewAddr ? !newAddr.line1 || !/^\d{6}$/.test(newAddr.pincode) || !newAddr.state || !newAddr.city : !selectedAddrId}>Next</Button>
          </div>
        )}

        {step === "receiver" && (
          <div className="mt-8 space-y-4">
            <h2 className="font-serif text-2xl">Receiver details</h2>
            {savedReceivers.length > 0 && <label className="block text-sm">Previous receivers<select aria-label="Previous receivers" defaultValue="" className="mt-2 w-full rounded-md border bg-popover px-3 py-2" onChange={e => { const selected = savedReceivers[Number(e.target.value)]; setReceiver(e.target.value === "" || !selected ? { name: "", phone: "", whatsapp: "" } : { ...selected, whatsapp: selected.whatsapp ?? "" }); }}><option value="">New receiver</option>{savedReceivers.map((r, i) => <option key={`${r.name}-${r.phone}-${r.whatsapp ?? ''}`} value={i}>{r.name} — {r.phone}{r.whatsapp ? ` · WhatsApp ${r.whatsapp}` : ''}</option>)}</select></label>}
            <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="Receiver name" value={receiver.name} onChange={(e) => setReceiver({ ...receiver, name: e.target.value })} />
            <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="Phone number" value={receiver.phone} onChange={(e) => setReceiver({ ...receiver, phone: e.target.value })} />
            <label className="block text-sm">WhatsApp number (optional)<input type="tel" autoComplete="tel" className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="WhatsApp number" value={receiver.whatsapp} onChange={(e) => setReceiver({ ...receiver, whatsapp: e.target.value })} /></label>
            {!optionalWhatsapp.safeParse(receiver.whatsapp).success && <p className="text-sm text-destructive">Enter a valid WhatsApp number.</p>}
            <div className="space-y-1">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <input aria-label="Coupon code" className="w-full min-w-0 rounded-md border bg-background px-3 py-2 text-sm" placeholder="Coupon code (optional)" value={couponCode}
                  onChange={(e) => { setCouponCode(e.target.value); setAppliedCode(""); setCouponMsg(""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void applyCoupon(); } }} />
                <Button type="button" variant="outline" className="shrink-0" onClick={() => void applyCoupon()} disabled={!couponCode.trim() || checkingCoupon}>{checkingCoupon ? "Checking…" : "Apply"}</Button>
              </div>
              {appliedCoupon && <p role="status" className="text-xs text-accent">Coupon applied: −₹{discount.toLocaleString("en-IN")}{appliedCoupon.kind === "percent" ? ` (${appliedCoupon.discount}% off)` : ""}</p>}
              {couponMsg && <p role="alert" className="text-xs text-destructive">{couponMsg}</p>}
            </div>

            <div className="rounded-md border bg-card p-4 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
              {appliedCoupon && <div className="flex justify-between text-accent"><span>Discount</span><span>−₹{discount.toLocaleString("en-IN")}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>₹{SHIPPING_CHARGE.toLocaleString("en-IN")}</span></div>
              {payLink && <div className="flex justify-between gap-3"><span>{GATEWAY_FEE_LABEL}</span><span className="shrink-0">{rupees(fee)}</span></div>}
              <div className="mt-2 flex justify-between font-medium"><span>{payLink ? "Total payable" : "Total"}</span><span>{rupees(total)}</span></div>
            </div>

            {payLink && !razorpayKeyId() && <p role="alert" className="text-sm text-destructive">Online payment is not set up yet. Please contact us to place your order.</p>}
            {unsaved && (
              <div role="alert" className="rounded-md border border-destructive p-3 text-sm">
                <p>Your payment was received (Payment ID <strong className="break-all">{unsaved.paymentId}</strong>) but the order could not be saved. Do not pay again — try saving it, or contact us with this Payment ID.</p>
                <Button type="button" className="mt-2" onClick={() => void retrySave()} disabled={busy}>{busy ? "Saving order…" : "Save my order"}</Button>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("address")} disabled={Boolean(unsaved)}>Back</Button>
              <Button onClick={confirm} disabled={busy || Boolean(unsaved) || (payLink && !razorpayKeyId()) || !receiver.name || !receiver.phone || !optionalWhatsapp.safeParse(receiver.whatsapp).success}>{busy ? "Placing order…" : payLink ? "Place Order & Pay" : "Confirm order"}</Button>
            </div>
          </div>
        )}

        {step === "done" && placed?.paymentStatus === "paid" && (
          <div className="mt-12 rounded-lg border bg-card p-8 text-center">
            <h2 className="font-serif text-3xl">Order Confirmed</h2>
            <p className="mt-3 text-muted-foreground">Thank you! Your payment was received.</p>
            <dl className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
              <div className="flex justify-between gap-3"><dt>Order ID</dt><dd className="font-medium">{placed.orderNo ?? placed.id}</dd></div>
              <div className="flex justify-between gap-3"><dt className="shrink-0">Payment ID</dt><dd className="min-w-0 break-all text-right font-medium">{placed.paymentId}</dd></div>
              {placed.gatewayFee !== undefined && <div className="flex justify-between gap-3"><dt>{GATEWAY_FEE_LABEL}</dt><dd>{rupees(placed.gatewayFee)}</dd></div>}
              <div className="flex justify-between gap-3 border-t pt-2 text-base font-semibold"><dt>Total paid</dt><dd>{rupees(placed.total)}</dd></div>
            </dl>
            <Link to="/" className="mt-6 inline-block"><Button>Continue shopping</Button></Link>
          </div>
        )}

        {step === "done" && placed?.paymentStatus !== "paid" && (
          <div className="mt-12 rounded-lg border bg-card p-8 text-center">
            <h2 className="font-serif text-3xl">Thank you!</h2>
            <p className="mt-3 text-muted-foreground">
              Your order has been placed. Once it is accepted, you will be informed to pay the amount.
            </p>
            <Link to="/" className="mt-6 inline-block"><Button>Continue shopping</Button></Link>
          </div>
        )}
      </div>
      <UserFooter />
    </div>
  );
}
