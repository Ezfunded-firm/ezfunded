'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/swr';

export default function ReadyPage() {
  const { data: accounts } = useApi<any[]>('/accounts');
  const account = accounts?.find((a) => a.status === 'PENDING_COOLING') ?? accounts?.[0];
  const [activated, setActivated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (account?.status === 'PENDING_COOLING') {
      api.post(`/accounts/${account.id}/activate`).then(() => setActivated(true)).catch((e) => setError(e?.message ?? 'Cooling not over yet'));
    } else if (account?.status === 'ACTIVE') {
      setActivated(true);
    }
  }, [account?.id, account?.status]);

  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-bull/20 grid place-items-center text-3xl text-bull">🚀</div>
        <h1 className="text-2xl font-bold mt-4">{activated ? 'Account activated' : error ? 'Almost there' : 'Activating…'}</h1>
        <p className="text-ink-dim text-sm mt-2">
          {activated ? 'You can now place orders. Trade with discipline.' : error ?? 'Talking to the platform…'}
        </p>
        <Link href="/app/trade" className="btn-primary mt-8 inline-flex">Open Trading Terminal →</Link>
      </div>
    </div>
  );
}
