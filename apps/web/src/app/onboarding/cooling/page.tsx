'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApi } from '@/lib/swr';

type Account = { id: string; status: string; startedAt: string | null; purchase: { coolingUntil: string | null } | null };

export default function CoolingPage() {
  const { data } = useApi<any[]>('/accounts');
  const account = data?.find((a) => a.status === 'PENDING_COOLING') ?? data?.[0];
  const coolingUntil = account?.purchase?.coolingUntil ? new Date(account.purchase.coolingUntil).getTime()
    : account?.startedAt ? new Date(account.startedAt).getTime() : null;
  const [now, setNow] = useState(Date.now());

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const remainingMs = coolingUntil ? Math.max(0, coolingUntil - now) : 0;
  const ready = coolingUntil != null && remainingMs === 0;
  const h = Math.floor(remainingMs / 3_600_000);
  const m = Math.floor((remainingMs % 3_600_000) / 60_000);
  const s = Math.floor((remainingMs % 60_000) / 1000);

  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-lg w-full text-center">
        <h1 className="text-2xl font-bold">Cooling period</h1>
        <p className="text-ink-dim text-sm mt-2">A mandatory 48-hour gap protects you from impulsive starts. Use this time to read the rules.</p>

        {coolingUntil ? (
          <div className="mt-8">
            <div className={`text-5xl font-mono font-bold ${ready ? 'text-bull' : 'text-brand'}`}>
              {ready ? 'READY' : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}
            </div>
            <div className="text-xs text-ink-mute mt-2">until you can start trading</div>
          </div>
        ) : (
          <div className="text-ink-mute text-sm mt-8">No active cooling — buy a challenge first.</div>
        )}

        <div className="mt-10 grid gap-2">
          <Link href="/rules" className="btn-ghost">Read the rules</Link>
          <Link href="/onboarding/risk" className="btn-ghost">Risk acknowledgment</Link>
          {ready && <Link href="/onboarding/ready" className="btn-primary">I'm ready to trade →</Link>}
        </div>
      </div>
    </div>
  );
}
