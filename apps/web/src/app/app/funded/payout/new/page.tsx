'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crumbs, PageHeader, Section } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

export default function PayoutRequest() {
  const { data: accounts } = useApi<any[]>('/accounts');
  const fundedAccounts = (accounts ?? []).filter((a) => a.phase === 'FUNDED');
  const [accountId, setAccountId] = useState('');
  const [amt, setAmt] = useState('1000');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const n = Number(amt) || 0;
  const tds = Math.round(n * 0.10);
  const net = n - tds;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!accountId) { setError('Pick a funded account'); return; }
    setBusy(true); setError(null);
    try {
      await api.post('/payouts', { accountId, amountInr: n });
      router.push('/app/funded/payouts');
    } catch (err: any) { setError(err?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <div className="p-8 max-w-2xl">
      <Crumbs items={[{ label: 'Funded', href: '/app/funded' }, { label: 'Request payout' }]} />
      <PageHeader title="Request payout" subtitle="TDS u/s 194J 10% applied automatically." />
      <Section>
        <form onSubmit={submit}>
          <label className="text-sm text-ink-dim">Funded account</label>
          <select className="input mt-1" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="">— Select —</option>
            {fundedAccounts.map((a) => <option key={a.id} value={a.id}>{a.plan?.name ?? a.id} · ₹{Number(a.totalProfit).toFixed(0)} profit</option>)}
          </select>

          <label className="text-sm text-ink-dim mt-4 block">Amount (INR)</label>
          <input className="input mt-1 font-mono text-xl" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))} />

          <div className="grid grid-cols-3 gap-3 mt-6 text-sm">
            <Box k="Gross" v={`₹${n.toLocaleString('en-IN')}`} />
            <Box k="TDS (10%)" v={`-₹${tds.toLocaleString('en-IN')}`} />
            <Box k="Net to bank" v={`₹${net.toLocaleString('en-IN')}`} accent />
          </div>

          {error && <div className="text-bear text-sm mt-3">{error}</div>}
          <button disabled={busy || n < 100} className="btn-primary mt-6">
            {busy ? 'Submitting…' : 'Submit request'}
          </button>
        </form>
      </Section>
    </div>
  );
}

function Box({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className={`rounded p-3 ${accent ? 'bg-brand/10 border border-brand/30' : 'bg-bg-soft'}`}>
      <div className="text-ink-mute text-xs">{k}</div>
      <div className={`font-mono mt-1 ${accent ? 'text-brand text-lg' : ''}`}>{v}</div>
    </div>
  );
}
