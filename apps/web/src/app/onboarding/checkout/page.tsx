'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ApiPlan, inr } from '@/lib/plans';

declare global { interface Window { Razorpay?: any } }

const RZP_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center text-ink-mute text-sm">Loading…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}

function CheckoutInner() {
  const router = useRouter();
  const params = useSearchParams();
  const planCode = params.get('plan') ?? 'STARTER';
  const [plan, setPlan] = useState<ApiPlan | null>(null);
  const [coupon, setCoupon] = useState('');
  const [discountInr, setDiscountInr] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<ApiPlan>(`/plans/${planCode}`).then(setPlan).catch(() => setError('Plan not found'));
    // load Razorpay checkout script
    if (!document.getElementById('rzp-script')) {
      const s = document.createElement('script');
      s.id = 'rzp-script'; s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.async = true;
      document.body.appendChild(s);
    }
  }, [planCode]);

  const base = plan ? plan.feeInr - discountInr : 0;
  const gst = plan ? Math.round((base * plan.gstPct) / 100) : 0;
  const total = base + gst;

  async function applyCoupon() {
    if (!plan) return;
    setCouponMsg(null);
    try {
      const r = await api.post<{ discountInr: number }>('/coupons/validate', { code: coupon, planCode: plan.code, amountInr: plan.feeInr });
      setDiscountInr(r.discountInr); setCouponMsg(`Applied: ₹${r.discountInr} off`);
    } catch (e: any) { setDiscountInr(0); setCouponMsg(e?.message ?? 'Invalid coupon'); }
  }

  async function payNow() {
    if (!plan) return;
    setBusy(true); setError(null);
    try {
      const purchase = await api.post<any>('/purchases', { planCode: plan.code, couponCode: coupon || undefined });
      if (!RZP_KEY) {
        setError('Razorpay not configured (NEXT_PUBLIC_RAZORPAY_KEY_ID). Set it to enable real checkout.');
        return;
      }
      const rzp = new window.Razorpay({
        key: RZP_KEY,
        order_id: purchase.razorpayOrderId,
        amount: purchase.totalInr * 100,
        currency: 'INR',
        name: 'EzFunded',
        description: `${plan.name} Challenge`,
        handler: async (resp: any) => {
          try {
            await api.post('/purchases/verify', resp);
            router.push('/onboarding/payment-success?id=' + purchase.id);
          } catch { router.push('/onboarding/payment-failed'); }
        },
        modal: { ondismiss: () => router.push('/onboarding/payment-failed') },
        theme: { color: '#7c5cff' },
      });
      rzp.open();
    } catch (e: any) { setError(e?.message ?? 'Failed to create order'); }
    finally { setBusy(false); }
  }

  if (!plan) return <div className="min-h-screen grid place-items-center text-ink-mute">Loading…</div>;

  return (
    <div className="min-h-screen px-6 py-16 bg-hero-grad">
      <div className="mx-auto max-w-3xl">
        <Link href="/plans" className="text-xs text-ink-mute hover:text-ink">← Change plan</Link>
        <h1 className="text-3xl font-bold mt-4">Checkout</h1>
        <p className="text-ink-dim text-sm">{plan.name} challenge</p>
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="card p-6">
            <h2 className="font-semibold mb-3">Order summary</h2>
            <Row k={`${plan.name} fee`} v={inr(plan.feeInr)} />
            {discountInr > 0 && <Row k="Coupon discount" v={`-${inr(discountInr)}`} />}
            <Row k={`GST (${plan.gstPct}%)`} v={inr(gst)} />
            <div className="border-t border-bg-line my-3" />
            <Row k="Total payable" v={inr(total)} bold />

            <label className="block mt-6">
              <div className="text-xs text-ink-mute mb-1">Coupon code</div>
              <div className="flex gap-2">
                <input className="input flex-1 font-mono uppercase" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="WELCOME10" />
                <button onClick={applyCoupon} className="btn-ghost text-xs">Apply</button>
              </div>
              {couponMsg && <div className="text-xs mt-1 text-ink-dim">{couponMsg}</div>}
            </label>
          </div>
          <div className="card p-6 flex flex-col">
            <h2 className="font-semibold mb-3">What you get</h2>
            <ul className="text-sm text-ink-dim space-y-2">
              <li>· Account size {inr(Number(plan.accountSizeInr))}</li>
              <li>· {plan.steps}-step evaluation</li>
              <li>· {plan.splitPctTrader}% / {100 - plan.splitPctTrader}% profit split</li>
              <li>· 48-hour cooling period before trading</li>
              <li>· Real-time Angel One market data</li>
            </ul>
            {error && <div className="text-bear text-sm mt-3">{error}</div>}
            <button disabled={busy} onClick={payNow} className="btn-primary mt-auto w-full">
              {busy ? 'Creating order…' : `Pay ${inr(total)}`}
            </button>
            <div className="text-[10px] text-ink-mute text-center mt-2">Secure checkout via Razorpay · UPI / Cards / Netbanking</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between py-1 text-sm ${bold ? 'font-semibold text-base' : 'text-ink-dim'}`}>
      <span>{k}</span><span className="font-mono text-ink">{v}</span>
    </div>
  );
}
