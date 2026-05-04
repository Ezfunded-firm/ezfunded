'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crumbs, PageHeader, Section } from '@/components/PageKit';
import { api } from '@/lib/api';

export default function KycPan() {
  const r = useRouter();
  const [pan, setPan] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.post('/kyc/pan', { panNumber: pan.toUpperCase(), panName: name }); r.push('/kyc/aadhaar'); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <div className="p-8 max-w-xl">
      <Crumbs items={[{ label: 'KYC', href: '/kyc' }, { label: 'PAN' }]} />
      <PageHeader title="PAN verification" subtitle="Step 1 — name + number." />
      <Section>
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <div className="text-xs text-ink-mute mb-1">PAN number</div>
            <input className="input font-mono uppercase" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" />
          </label>
          <label className="block">
            <div className="text-xs text-ink-mute mb-1">Name (as on PAN)</div>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {err && <div className="text-bear text-sm">{err}</div>}
          <button disabled={busy} className="btn-primary">{busy ? 'Submitting…' : 'Continue'}</button>
        </form>
      </Section>
    </div>
  );
}
