'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const SCREENS = [
  {
    title: '1 of 3 — The platform is simulated',
    body: 'Every fill on EzFunded is simulated against live NSE/BSE prices. You never trade real securities. Profit splits are payouts for skill demonstration, NOT investment returns. Past simulator results do not predict real broker performance.',
    confirm: 'I understand this is a simulator with skill-based payouts — not a brokerage account.',
  },
  {
    title: '2 of 3 — Rules are strict and automatic',
    body: 'Drawdown, daily-DD, hedging, news-blackout, and rate-limit rules are enforced server-side. A breach ends your account immediately. There are NO appeals on objective rule breaches. Most participants do NOT reach the funded phase.',
    confirm: 'I understand a single breach ends my account permanently and I will not be refunded.',
  },
  {
    title: '3 of 3 — Tax & data',
    body: 'Profit splits are subject to TDS u/s 194J at 10%. You are responsible for declaring this income. Your KYC, IP, device fingerprint, and behavioural patterns are recorded for fraud prevention as described in the Privacy Policy.',
    confirm: 'I accept the tax implications and the data collection described in the Privacy Policy.',
  },
];

export default function RiskAck() {
  const r = useRouter();
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState(false);
  const s = SCREENS[step];

  function next() {
    if (!checked) return;
    setChecked(false);
    if (step === SCREENS.length - 1) r.push('/onboarding/checklist');
    else setStep((x) => x + 1);
  }

  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-2xl w-full">
        <div className="flex items-center gap-2 text-xs text-ink-mute">
          {SCREENS.map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded ${i <= step ? 'bg-brand' : 'bg-bg-line'}`} />
          ))}
        </div>
        <h1 className="text-2xl font-bold mt-6">{s.title}</h1>
        <p className="text-ink-dim mt-4 leading-relaxed">{s.body}</p>
        <label className="flex items-start gap-3 mt-8 cursor-pointer text-sm">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-1" />
          <span>{s.confirm}</span>
        </label>
        <div className="flex justify-between mt-8">
          <Link href="/onboarding/cooling" className="btn-ghost">Back</Link>
          <button disabled={!checked} onClick={next} className="btn-primary">
            {step === SCREENS.length - 1 ? 'Continue to checklist' : 'Next'} →
          </button>
        </div>
      </div>
    </div>
  );
}
