'use client';

import Link from 'next/link';
import clsx from 'clsx';

const STEPS = [
  { href: '/kyc/pan', label: 'PAN' },
  { href: '/kyc/aadhaar', label: 'Aadhaar' },
  { href: '/kyc/selfie', label: 'Selfie' },
  { href: '/kyc/address', label: 'Address' },
  { href: '/kyc/bank', label: 'Bank' },
  { href: '/kyc/review', label: 'Review' },
];

export function KycLayout({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-6 py-12 bg-hero-grad">
      <div className="mx-auto max-w-2xl">
        <Link href="/kyc" className="text-xs text-ink-mute hover:text-ink">← KYC home</Link>
        <ol className="flex items-center gap-2 mt-6 text-xs">
          {STEPS.map((s, i) => (
            <li key={s.href} className="flex items-center gap-2">
              <Link href={s.href}
                className={clsx(
                  'h-7 w-7 rounded-full grid place-items-center font-mono',
                  active === s.href ? 'bg-brand text-white' : 'bg-bg-card text-ink-mute',
                )}>{i + 1}</Link>
              <span className={clsx('hidden md:inline', active === s.href ? 'text-ink' : 'text-ink-mute')}>{s.label}</span>
              {i < STEPS.length - 1 && <span className="text-ink-mute">·</span>}
            </li>
          ))}
        </ol>
        <div className="card p-8 mt-6">{children}</div>
      </div>
    </div>
  );
}
