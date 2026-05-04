'use client';

import { useState } from 'react';
import Link from 'next/link';

const ITEMS = [
  'I have read the full trading rules at /rules',
  'My KYC is approved (PAN, Aadhaar, bank, selfie)',
  'I have set up a strong, unique password / TOTP MFA',
  'I am trading from my own device on a non-VPN connection in India',
  'I will set a stop-loss within 15 seconds of every entry',
  'I will not run any algorithmic trading or use bots',
  'I will not share my account with anyone',
];

export default function Checklist() {
  const [checked, setChecked] = useState<boolean[]>(ITEMS.map(() => false));
  const allDone = checked.every(Boolean);
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-xl w-full">
        <h1 className="text-2xl font-bold">Pre-trade checklist</h1>
        <p className="text-ink-dim text-sm mt-2">Confirm each item. The platform won't accept orders until your account is active.</p>
        <ul className="mt-8 space-y-3">
          {ITEMS.map((it, i) => (
            <li key={i}>
              <label className="flex items-start gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={checked[i]}
                  onChange={(e) => setChecked((c) => c.map((v, j) => j === i ? e.target.checked : v))}
                  className="mt-1" />
                <span>{it}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="flex justify-between mt-8">
          <Link href="/onboarding/risk" className="btn-ghost">Back</Link>
          <Link href={allDone ? '/onboarding/ready' : '#'} aria-disabled={!allDone}
            className={`btn-primary ${!allDone ? 'opacity-50 pointer-events-none' : ''}`}>I'm ready →</Link>
        </div>
      </div>
    </div>
  );
}
